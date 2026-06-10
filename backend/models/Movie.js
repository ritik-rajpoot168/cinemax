const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  rating: { type: Number, min: 1, max: 10, required: true },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const showTimeSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  time: { type: String, required: true }, // e.g. "10:30 AM"
  hall: { type: String, required: true },
  totalSeats: { type: Number, default: 80 },
  bookedSeats: [String], // e.g. ["A1", "B3"]
  price: { type: Number, required: true },
  format: { type: String, enum: ['2D', '3D', 'IMAX', '4DX'], default: '2D' },
});

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  genre: [{ type: String, required: true }],
  language: [{ type: String, default: ['English'] }],
  director: String,
  cast: [String],
  duration: { type: Number, required: true }, // in minutes
  releaseDate: { type: Date, required: true },
  posterUrl: { type: String, required: true },
  bannerUrl: { type: String, default: '' },
  trailerUrl: { type: String, default: '' },
  rating: { type: Number, default: 0, min: 0, max: 10 },
  imdbRating: { type: Number, default: 0, min: 0, max: 10 },
  criticsRating: { type: Number, default: 0, min: 0, max: 100 },
  category: { type: String, default: '' },
  totalRatings: { type: Number, default: 0 },
  reviews: [reviewSchema],
  showTimes: [showTimeSchema],
  status: { type: String, enum: ['now_showing', 'coming_soon', 'ended'], default: 'now_showing' },
  featured: { type: Boolean, default: false },
  ageRating: { type: String, enum: ['U', 'UA', 'A', 'S', 'PG', 'PG-13', 'R'], default: 'UA' },
}, { timestamps: true });

// Virtual for average rating
movieSchema.virtual('avgRating').get(function () {
  if (!this.reviews?.length) return 0;
  return (this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length).toFixed(1);
});

movieSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Movie', movieSchema);
