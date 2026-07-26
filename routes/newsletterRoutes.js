const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');

// Simple newsletter subscriber model (inline for simplicity)
const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
}, { timestamps: true });

const Subscriber = mongoose.models.Subscriber || mongoose.model('Subscriber', subscriberSchema);

router.post('/subscribe', asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400);
    throw new Error('Email is required');
  }

  try {
    await Subscriber.create({ email });
    sendResponse(res, 201, true, null, 'Subscribed successfully');
  } catch (err) {
    if (err.code === 11000) {
      // Duplicate email — still return success (don't reveal if email is already subscribed)
      sendResponse(res, 200, true, null, 'Subscribed successfully');
    } else {
      throw err;
    }
  }
}));

module.exports = router;