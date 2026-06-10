const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  movieTitle: String,
  showTimeId: { type: mongoose.Schema.Types.ObjectId, required: true },
  showDate: Date,
  showTime: String,
  hall: String,
  theatre: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre' },
  theatreName: String,
  theatreAddress: String,
  city: String,
  seats: [{ type: String, required: true }], // e.g. ["A1", "A2"]
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentIntentId: String, // Stripe Payment Intent ID
  bookingStatus: { type: String, enum: ['confirmed', 'cancelled', 'pending'], default: 'pending' },
  format: String,
  bookingCode: { type: String, unique: true },
}, { timestamps: true });

// Generate unique booking code before save
bookingSchema.pre('save', function (next) {
  if (!this.bookingCode) {
    this.bookingCode = 'BK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
