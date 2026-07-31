const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['bulk', 'distributor', 'partner'],
    required: true,
  },
  // Common fields
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true },
  company: { type: String, trim: true },
  message: { type: String, required: true },

  // Bulk order specific
  products: { type: String },
  quantity: { type: String },
  deliveryLocation: { type: String },

  // Distributor specific
  region: { type: String },
  currentBusiness: { type: String },
  investmentCapacity: { type: String },

  // Partner specific
  partnershipType: { type: String },
  website: { type: String },

  status: {
    type: String,
    enum: ['new', 'reviewing', 'contacted', 'closed'],
    default: 'new',
  },
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);