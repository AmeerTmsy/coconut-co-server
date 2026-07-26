const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createOrder, getMyOrders, getOrderById, cancelOrder, createRazorpayOrderHandler, verifyPaymentHandler } = require('../controllers/orderController');

router.use(protect);

router.post('/', createOrder);
router.post('/create-razorpay-order', createRazorpayOrderHandler);
router.post('/verify-payment', verifyPaymentHandler);
router.get('/', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

module.exports = router;