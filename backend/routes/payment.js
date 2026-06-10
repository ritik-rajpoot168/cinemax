const router = require('express').Router();
const express = require('express');
const { auth } = require('../middleware/auth');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');

// Safe Stripe initialization — won't crash at startup if key is missing
let stripe;
try {
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('your_stripe')) {
    console.warn('⚠️  STRIPE_SECRET_KEY not configured — payment routes will return errors');
    stripe = null;
  } else {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (e) {
  console.error('Stripe init failed:', e.message);
  stripe = null;
}

const requireStripe = (req, res, next) => {
  if (!stripe) return res.status(503).json({ message: 'Payment service not configured. Add STRIPE_SECRET_KEY to .env' });
  next();
};

// Create Payment Intent (Step 1)
router.post('/create-payment-intent', auth, requireStripe, async (req, res) => {
  try {
    const { amount, bookingData } = req.body;

    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid amount' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe uses the smallest unit, paise for INR
      currency: 'inr',
      metadata: {
        userId: req.user._id.toString(),
        movieId: bookingData.movieId,
        seats: bookingData.seats.join(','),
      },
    });

    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (err) {
    res.status(500).json({ message: 'Payment error', error: err.message });
  }
});

// Confirm booking after successful payment (Step 2)
router.post('/confirm', auth, requireStripe, async (req, res) => {
  try {
    const { paymentIntentId, bookingData } = req.body;

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed' });
    }

    const movie = await Movie.findById(bookingData.movieId);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });

    const showTime = movie.showTimes.id(bookingData.showTimeId);
    if (!showTime) return res.status(404).json({ message: 'Showtime not found' });

    // Check seats still available
    const conflict = bookingData.seats.filter(s => showTime.bookedSeats.includes(s));
    if (conflict.length > 0) {
      return res.status(409).json({ message: `Seats ${conflict.join(', ')} already booked` });
    }

    // Mark seats as booked
    showTime.bookedSeats.push(...bookingData.seats);
    await movie.save();

    // Create booking record
    const booking = await new Booking({
      user: req.user._id,
      movie: bookingData.movieId,
      movieTitle: movie.title,
      showTimeId: bookingData.showTimeId,
      showDate: showTime.date,
      showTime: showTime.time,
      hall: showTime.hall,
      theatre: bookingData.theatreId,
      theatreName: bookingData.theatreName,
      theatreAddress: bookingData.theatreAddress,
      city: bookingData.city,
      seats: bookingData.seats,
      totalAmount: bookingData.totalAmount,
      paymentStatus: 'paid',
      paymentIntentId,
      bookingStatus: 'confirmed',
      format: showTime.format,
    }).save();

    res.json({ booking, message: 'Booking confirmed!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Stripe webhook (for production use) — raw body parsing handled in server.js
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    if (event.type === 'payment_intent.payment_failed') {
      const pi = event.data.object;
      await Booking.findOneAndUpdate(
        { paymentIntentId: pi.id },
        { paymentStatus: 'failed', bookingStatus: 'cancelled' }
      );
    }
    res.json({ received: true });
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

module.exports = router;
