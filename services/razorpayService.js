const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Creates a Razorpay order — this is what the frontend uses to open the payment popup
const createRazorpayOrder = async (amount) => {
  const order = await razorpay.orders.create({
    amount: amount * 100, // Razorpay works in paise (1 rupee = 100 paise)
    currency: 'INR',
    receipt: `receipt_${Date.now()}`,
  });
  return order;
};

// Verifies the payment signature Razorpay sends back after a successful payment
// This is the security check — without it, anyone could fake a successful payment
const verifyPaymentSignature = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');
  return expectedSignature === razorpaySignature;
};

module.exports = { createRazorpayOrder, verifyPaymentSignature };