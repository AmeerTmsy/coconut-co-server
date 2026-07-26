const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');

// @desc  Dashboard stats
// @route GET /api/admin/dashboard
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    totalProducts,
    totalCustomers,
    recentOrders,
    lowStockProducts,
    revenueData,
  ] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    Product.find({ 'variants.stockQuantity': { $lte: 5 } }),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
  ]);

  const totalRevenue = await Order.aggregate([
    { $match: { status: { $ne: 'Cancelled' } } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);

  sendResponse(res, 200, true, {
    stats: {
      totalOrders,
      totalProducts,
      totalCustomers,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
    recentOrders,
    lowStockProducts,
    revenueData,
  });
});

// @desc  Get all orders (admin)
// @route GET /api/admin/orders
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = status ? { status } : {};
  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  sendResponse(res, 200, true, {
    orders,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc  Update order status (admin)
// @route PUT /api/admin/orders/:id/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Return Requested', 'Refunded'];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid status value');
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  sendResponse(res, 200, true, { order }, 'Order status updated');
});

// @desc  Get all customers (admin)
// @route GET /api/admin/customers
const getAllCustomers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [customers, total] = await Promise.all([
    User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments({ role: 'customer' }),
  ]);

  sendResponse(res, 200, true, {
    customers,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc  Admin CRUD for products
// @route POST /api/admin/products
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  sendResponse(res, 201, true, { product }, 'Product created');
});

// @desc  Update product
// @route PUT /api/admin/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) { res.status(404); throw new Error('Product not found'); }
  sendResponse(res, 200, true, { product }, 'Product updated');
});

// @desc  Delete product
// @route DELETE /api/admin/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }
  sendResponse(res, 200, true, null, 'Product deleted');
});

// @desc  Admin CRUD for categories
// @route POST /api/admin/categories
const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  sendResponse(res, 201, true, { category }, 'Category created');
});

// @desc  Update category
// @route PUT /api/admin/categories/:id
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) { res.status(404); throw new Error('Category not found'); }
  sendResponse(res, 200, true, { category }, 'Category updated');
});

// @desc  Delete category
// @route DELETE /api/admin/categories/:id
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) { res.status(404); throw new Error('Category not found'); }
  sendResponse(res, 200, true, null, 'Category deleted');
});


// @desc  Get all products (admin)
// @route GET /api/admin/products
const getAllProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search = '', category } = req.query;

  const filter = {};

  if (search) {
    filter.name = {
      $regex: search,
      $options: 'i',
    };
  }

  if (category) {
    filter.category = category;
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  sendResponse(res, 200, true, {
    products,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc  Get all categories (admin)
// @route GET /api/admin/categories
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({
    displayOrder: 1,
    name: 1,
  });

  sendResponse(res, 200, true, {
    categories,
  });
});

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,

  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,

  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};