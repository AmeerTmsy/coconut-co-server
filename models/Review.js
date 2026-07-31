const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  isApproved: { type: Boolean, default: true }, // auto-approve for now, admin can moderate later
}, { timestamps: true });

// One review per user per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// After saving a review, recompute the product's average rating
reviewSchema.post('save', async function () {
  const Review = this.constructor;
  const Product = mongoose.model('Product');

  const stats = await Review.aggregate([
    { $match: { product: this.product, isApproved: true } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(this.product, {
      ratingAvg: Math.round(stats[0].avg * 10) / 10,
      ratingCount: stats[0].count,
    });
  }
});

// Also recompute after a review is deleted
reviewSchema.post('findOneAndDelete', async function (doc) {
  if (!doc) return;
  const Review = mongoose.model('Review');
  const Product = mongoose.model('Product');

  const stats = await Review.aggregate([
    { $match: { product: doc.product, isApproved: true } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await Product.findByIdAndUpdate(doc.product, {
    ratingAvg: stats.length > 0 ? Math.round(stats[0].avg * 10) / 10 : 0,
    ratingCount: stats.length > 0 ? stats[0].count : 0,
  });
});

module.exports = mongoose.model('Review', reviewSchema);