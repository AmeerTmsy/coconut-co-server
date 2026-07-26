const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  label: { type: String, required: true },       // e.g. "200ml", "500g"
  price: { type: Number, required: true },
  mrp: { type: Number, required: true },
  stockQuantity: { type: Number, required: true, default: 0 },
  sku: { type: String, required: true },
}, { _id: true });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  shortDescription: { type: String, required: true },
  longDescription: { type: String, required: true },
  images: [{ type: String, required: true }],

  variants: [variantSchema],

  ingredients: [{ type: String }],
  usageInstructions: { type: String },
  benefits: [{ type: String }],
  nutritionalInfo: { type: mongoose.Schema.Types.Mixed },

  tags: [{ type: String }],

  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },

  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },

  seoTitle: { type: String },
  seoDescription: { type: String },

}, { timestamps: true });

// Virtual: lowest price across variants, useful for listing cards
productSchema.virtual('startingPrice').get(function () {
  if (!this.variants || this.variants.length === 0) return null;
  return Math.min(...this.variants.map(v => v.price));
});

// Virtual: is the product in stock at all (any variant)
productSchema.virtual('inStock').get(function () {
  return this.variants?.some(v => v.stockQuantity > 0) ?? false;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);