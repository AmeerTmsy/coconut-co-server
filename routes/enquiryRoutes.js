const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');
const Enquiry = require('../models/Enquiry');
const { protect, adminOnly } = require('../middleware/auth');

// @desc  Submit an enquiry
// @route POST /api/enquiry
router.post('/', asyncHandler(async (req, res) => {
  const { type, name, email, phone, message } = req.body;

  if (!type || !name || !email || !phone || !message) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  const enquiry = await Enquiry.create(req.body);
  sendResponse(res, 201, true, { id: enquiry._id }, 'Enquiry submitted successfully');
}));

// @desc  Get all enquiries (admin)
// @route GET /api/enquiry
router.get('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { type } = req.query;
  const filter = type ? { type } : {};
  const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });
  sendResponse(res, 200, true, { enquiries });
}));

module.exports = router;