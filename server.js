require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const asyncHandler = require('./middleware/asyncHandler');

const mongoose = require('mongoose');

// Register all models so populate() can find them
require('./models/Category');
require('./models/Product');
require('./models/User');
require('./models/Order');
require('./models/Review');

const app = express();

// Core middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Cross-site cookies require checking the origin of browser mutations.
app.use('/api', (req, res, next) => {
  const origin = req.get('Origin');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      origin && origin !== process.env.CLIENT_URL) {
    return res.status(403).json({ success: false, message: 'Origin not allowed' });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database temporarily unavailable' });
  }
  next();
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/newsletter', require('./routes/newsletterRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/enquiry', require('./routes/enquiryRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));

// Test route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Coconut e-commerce API is running',
  });
});

// Sitemap
app.get('/sitemap.xml', asyncHandler(async (req, res) => {
  const Product = require('./models/Product');
  const products = await Product.find({}, 'slug updatedAt');

  const staticPages = [
    { url: '/', priority: '1.0' },
    { url: '/shop', priority: '0.9' },
    { url: '/about', priority: '0.7' },
    { url: '/contact', priority: '0.6' },
    { url: '/faq', priority: '0.6' },
    { url: '/bulk-enquiry', priority: '0.5' },
    { url: '/distributor-enquiry', priority: '0.5' },
    { url: '/partner-enquiry', priority: '0.5' },
    { url: '/privacy-policy', priority: '0.3' },
    { url: '/refund-policy', priority: '0.3' },
    { url: '/shipping-policy', priority: '0.3' },
    { url: '/terms', priority: '0.3' },
  ]

  const BASE_URL = process.env.CLIENT_URL || 'https://coconutco.in'

  const urls = [
    ...staticPages.map(({ url, priority }) => `
    <url>
      <loc>${BASE_URL}${url}</loc>
      <priority>${priority}</priority>
    </url>`),
    ...products.map((p) => `
    <url>
      <loc>${BASE_URL}/product/${p.slug}</loc>
      <lastmod>${p.updatedAt.toISOString().split('T')[0]}</lastmod>
      <priority>0.8</priority>
    </url>`),
  ].join('')

  res.header('Content-Type', 'application/xml')
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/0.9">${urls}</urlset>`
  )
}))

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

// Centralized error handler (catches anything that calls next(err))
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500)).json({
    success: false,
    message: err.message || 'Server error',
  });
});

const PORT = process.env.PORT || 5001;
const start = async () => {
  try {
    if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL) {
      throw new Error('CLIENT_URL is required in production');
    }
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    // Avoid logging credentials that could appear in connection error messages.
    console.error('Server startup failed:', error.name,
      'Check MONGO_URI, MongoDB credentials, cluster status and network access.');
    process.exit(1);
  }
};

start();