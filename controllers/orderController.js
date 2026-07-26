const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');
const generateOrderNumber = require('../utils/generateOrderNumber');
const { createRazorpayOrder, verifyPaymentSignature } = require('../services/razorpayService');

// @desc    Create a new order (COD for now, ONLINE payment added later)
// @route   POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }
  if (!shippingAddress) {
    res.status(400);
    throw new Error('Shipping address is required');
  }

  // Re-validate stock and prices from the DATABASE, never trust the cart sent by the client
  let subtotal = 0;
  const orderItems = [];

  for (const cartItem of items) {
    const product = await Product.findById(cartItem.productId);
    if (!product) {
      res.status(400);
      throw new Error(`Product no longer exists`);
    }

    const variant = product.variants.id(cartItem.variantId);
    if (!variant) {
      res.status(400);
      throw new Error(`A selected size for "${product.name}" is no longer available`);
    }

    if (variant.stockQuantity < cartItem.quantity) {
      res.status(400);
      throw new Error(`Not enough stock for "${product.name}" (${variant.label}). Only ${variant.stockQuantity} left.`);
    }

    subtotal += variant.price * cartItem.quantity;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0],
      variantId: variant._id,
      variantLabel: variant.label,
      price: variant.price,
      quantity: cartItem.quantity,
    });
  }

  const shippingFee = subtotal >= 999 ? 0 : 49;
  const total = subtotal + shippingFee;

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: paymentMethod || 'COD',
    paymentStatus: paymentMethod === 'COD' ? 'pending' : 'pending',
    orderNumber: generateOrderNumber(),
  });

  // Decrement stock for each purchased variant
  for (const item of orderItems) {
    await Product.updateOne(
      { _id: item.product, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stockQuantity': -item.quantity } }
    );
  }

  sendResponse(res, 201, true, { order }, 'Order placed successfully');
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  sendResponse(res, 200, true, { orders });
});

// @desc    Get a single order by ID (must belong to the logged-in user)
// @route   GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  sendResponse(res, 200, true, { order });
});

// @desc    Cancel an order (only if status is Placed or Confirmed)
// @route   PUT /api/orders/:id/cancel
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (!['Placed', 'Confirmed'].includes(order.status)) {
    res.status(400);
    throw new Error(`Order cannot be cancelled once it is ${order.status}`);
  }

  order.status = 'Cancelled';
  await order.save();

  // Restock the items since the order was cancelled
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stockQuantity': item.quantity } }
    );
  }

  sendResponse(res, 200, true, { order }, 'Order cancelled');
});

// @desc    Create a Razorpay order (called before showing payment popup)
// @route   POST /api/orders/create-razorpay-order
const createRazorpayOrderHandler = asyncHandler(async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount < 1) {
    res.status(400);
    throw new Error('Invalid amount');
  }

  const razorpayOrder = await createRazorpayOrder(amount);

  sendResponse(res, 200, true, {
    orderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

// @desc    Verify payment + create our Order record
// @route   POST /api/orders/verify-payment
const verifyPaymentHandler = asyncHandler(async (req, res) => {
  const {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    items,
    shippingAddress,
  } = req.body;

  // Step 1: verify the signature
  const isValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

  if (!isValid) {
    res.status(400);
    throw new Error('Payment verification failed — invalid signature');
  }

  // Step 2: re-validate stock and prices (same as COD flow — never trust client)
  let subtotal = 0;
  const orderItems = [];

  for (const cartItem of items) {
    const product = await Product.findById(cartItem.productId);
    if (!product) {
      res.status(400);
      throw new Error('A product in your cart no longer exists');
    }

    const variant = product.variants.id(cartItem.variantId);
    if (!variant) {
      res.status(400);
      throw new Error(`A selected size for "${product.name}" is no longer available`);
    }

    if (variant.stockQuantity < cartItem.quantity) {
      res.status(400);
      throw new Error(`Not enough stock for "${product.name}" (${variant.label})`);
    }

    subtotal += variant.price * cartItem.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0],
      variantId: variant._id,
      variantLabel: variant.label,
      price: variant.price,
      quantity: cartItem.quantity,
    });
  }

  const shippingFee = subtotal >= 999 ? 0 : 49;
  const total = subtotal + shippingFee;

  // Step 3: create the order record, marked as paid
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: 'ONLINE',
    paymentStatus: 'paid',
    status: 'Confirmed', // online payments go straight to Confirmed
    orderNumber: generateOrderNumber(),
  });

  // Step 4: decrement stock
  for (const item of orderItems) {
    await Product.updateOne(
      { _id: item.product, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stockQuantity': -item.quantity } }
    );
  }

  sendResponse(res, 201, true, { order }, 'Payment verified and order placed');
});

module.exports = { createOrder, getMyOrders, getOrderById, cancelOrder, createRazorpayOrderHandler, verifyPaymentHandler };