const Review = require('../models/Review');
const Order = require('../models/Order');
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');

// @desc  Get all approved reviews for a product
// @route GET /api/reviews/:productId
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({
    product: req.params.productId,
    isApproved: true,
  })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  sendResponse(res, 200, true, { reviews });
});

// @desc  Submit a review (must have purchased the product)
// @route POST /api/reviews/:productId
const createReview = asyncHandler(async (req, res) => {
  const { rating, title, body } = req.body;
  const { productId } = req.params;

  if (!rating || !title || !body) {
    res.status(400);
    throw new Error('Rating, title, and review body are required');
  }

  // Check the user has actually ordered this product
  const hasPurchased = await Order.findOne({
    user: req.user._id,
    status: 'Delivered',
    'items.product': productId,
  });

  if (!hasPurchased) {
    res.status(403);
    throw new Error('You can only review products you have purchased and received');
  }

  // Check for duplicate review
  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating: Number(rating),
    title,
    body,
  });

  await review.populate('user', 'name');
  sendResponse(res, 201, true, { review }, 'Review submitted successfully');
});

// @desc  Delete own review
// @route DELETE /api/reviews/:reviewId
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findOneAndDelete({
    _id: req.params.reviewId,
    user: req.user._id,
  });

  if (!review) {
    res.status(404);
    throw new Error('Review not found or not yours to delete');
  }

  sendResponse(res, 200, true, null, 'Review deleted');
});

module.exports = { getProductReviews, createReview, deleteReview };