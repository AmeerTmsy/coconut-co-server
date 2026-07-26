const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');
const Contact = require('../models/Contact');
const { protect, adminOnly } = require('../middleware/auth');

// @desc  Submit a contact form
// @route POST /api/contact
router.post('/', asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  const submission = await Contact.create({ name, email, phone, subject, message });
  sendResponse(res, 201, true, { id: submission._id }, 'Message sent successfully');
}));

// @desc  Get all contact submissions (admin)
// @route GET /api/contact
router.get('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const submissions = await Contact.find().sort({ createdAt: -1 });
  sendResponse(res, 200, true, { submissions });
}));

module.exports = router;