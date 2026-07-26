const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');

// @desc    Get all products (with filtering, sorting, pagination)
// @route   GET /api/products
const getProducts = asyncHandler(async (req, res) => {
  const {
    category, minPrice, maxPrice, tags, sort, search,
    page = 1, limit = 12,
  } = req.query;

  const filter = {};

  if (category) filter.category = category;
  if (tags) filter.tags = { $in: tags.split(',') };
  if (search) filter.name = { $regex: search, $options: 'i' };

  if (minPrice || maxPrice) {
    filter['variants.price'] = {};
    if (minPrice) filter['variants.price'].$gte = Number(minPrice);
    if (maxPrice) filter['variants.price'].$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 }; // default: newest first
  if (sort === 'price-asc') sortOption = { 'variants.0.price': 1 };
  if (sort === 'price-desc') sortOption = { 'variants.0.price': -1 };
  if (sort === 'rating') sortOption = { ratingAvg: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sortOption).skip(skip).limit(Number(limit)),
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

// @desc    Get single product by slug
// @route   GET /api/products/:slug
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Fetch related products from the same category, excluding this one
  const relatedProducts = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
  }).limit(4);

  sendResponse(res, 200, true, { product, relatedProducts });
});

module.exports = { getProducts, getProductBySlug };