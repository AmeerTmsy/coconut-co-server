const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { getProducts, getProductBySlug } = require('../controllers/productController');
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');

router.get('/categories', asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1 });
  sendResponse(res, 200, true, { categories });
}));

router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

module.exports = router;