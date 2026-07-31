const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.use(protect);

// @desc  Get wishlist
// @route GET /api/wishlist
router.get('/', asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  sendResponse(res, 200, true, { wishlist: user.wishlist });
}));

// @desc  Toggle product in wishlist (add if not present, remove if present)
// @route POST /api/wishlist/:productId
router.post('/:productId', asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { productId } = req.params;

  const exists = user.wishlist.includes(productId);

  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(productId);
  }

  await user.save();

  sendResponse(res, 200, true, {
    wishlist: user.wishlist,
    added: !exists,
  }, exists ? 'Removed from wishlist' : 'Added to wishlist');
}));

module.exports = router;