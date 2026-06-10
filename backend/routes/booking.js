const router = require('express').Router();
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const { auth } = require('../middleware/auth');

// Get user's bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title posterUrl genre')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booked seats for a showtime — MUST be before /:id to avoid route collision
router.get('/seats/:movieId/:showTimeId', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.movieId).select('showTimes');
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    const showTime = movie.showTimes.id(req.params.showTimeId);
    if (!showTime) return res.status(404).json({ message: 'Showtime not found' });
    res.json({ bookedSeats: showTime.bookedSeats, totalSeats: showTime.totalSeats });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single booking by ID — MUST be after /seats to avoid route collision
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id })
      .populate('movie', 'title posterUrl genre duration');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel booking
router.put('/cancel/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.bookingStatus === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });

    // Release seats
    const movie = await Movie.findById(booking.movie);
    if (movie) {
      const showTime = movie.showTimes.id(booking.showTimeId);
      if (showTime) {
        showTime.bookedSeats = showTime.bookedSeats.filter(s => !booking.seats.includes(s));
        await movie.save();
      }
    }

    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    res.json({ message: 'Booking cancelled and seats released' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
