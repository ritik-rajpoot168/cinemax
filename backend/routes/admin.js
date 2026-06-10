const router = require('express').Router();
const { adminAuth } = require('../middleware/auth');
const Movie = require('../models/Movie');
const User = require('../models/User');
const Booking = require('../models/Booking');

// Dashboard stats
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const [totalMovies, totalUsers, totalBookings, bookings] = await Promise.all([
      Movie.countDocuments(),
      User.countDocuments(),
      Booking.countDocuments({ paymentStatus: 'paid' }),
      Booking.find({ paymentStatus: 'paid' }).select('totalAmount createdAt seats'),
    ]);

    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalSeats = bookings.reduce((sum, b) => sum + b.seats.length, 0);

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await Booking.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          bookings: { $sum: 1 },
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Top movies by bookings
    const topMovies = await Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: '$movie', title: { $first: '$movieTitle' }, count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // Recent bookings
    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      stats: { totalMovies, totalUsers, totalBookings, totalRevenue, totalSeats },
      monthlyData,
      topMovies,
      recentBookings,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all users
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all bookings
router.get('/bookings', adminAuth, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user role
router.put('/users/:id/role', adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
