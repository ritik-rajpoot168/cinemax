const router = require('express').Router();
const Movie = require('../models/Movie');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

// GET all movies with search + filters
router.get('/', async (req, res) => {
  try {
    const { search, genre, language, status, sort, page = 1, limit = 12 } = req.query;
    const query = {};

    if (search) query.title = { $regex: search, $options: 'i' };
    if (genre) query.genre = { $in: genre.split(',') };
    if (language) query.language = { $in: language.split(',') };
    if (status) query.status = status;

    const sortObj = {};
    if (sort === 'rating') sortObj.rating = -1;
    else if (sort === 'newest') sortObj.releaseDate = -1;
    else if (sort === 'oldest') sortObj.releaseDate = 1;
    else sortObj.createdAt = -1;

    const total = await Movie.countDocuments(query);
    const movies = await Movie.find(query)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-reviews -showTimes');

    res.json({ movies, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET featured movies
router.get('/featured', async (req, res) => {
  try {
    const movies = await Movie.find({ featured: true, status: 'now_showing' }).limit(5);
    res.json(movies);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET recommendations based on user preferences/watch history
router.get('/recommendations', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchHistory', 'genre');
    const preferredGenres = user.preferences?.genres || [];

    // Collect genres from watch history
    const historyGenres = user.watchHistory.flatMap(m => m.genre);
    const allGenres = [...new Set([...preferredGenres, ...historyGenres])];

    let recommendations;
    if (allGenres.length > 0) {
      // Find movies matching genres, exclude already watched
      recommendations = await Movie.find({
        genre: { $in: allGenres },
        _id: { $nin: user.watchHistory.map(m => m._id) },
        status: 'now_showing',
      }).sort({ rating: -1 }).limit(10).select('-reviews -showTimes');
    } else {
      // Fallback: top-rated movies
      recommendations = await Movie.find({ status: 'now_showing' })
        .sort({ rating: -1 }).limit(10).select('-reviews -showTimes');
    }

    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single movie with full details
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('reviews.user', 'name avatar');
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST toggle favorite
router.post('/favorite/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const movieId = req.params.id;
    const idx = user.favorites.indexOf(movieId);
    if (idx === -1) {
      user.favorites.push(movieId);
    } else {
      user.favorites.splice(idx, 1);
    }
    await user.save();
    res.json({ favorites: user.favorites, isFavorite: idx === -1 });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST add review
router.post('/review/:id', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) return res.status(400).json({ message: 'Rating and comment required' });

    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });

    // Check if user already reviewed
    const existing = movie.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (existing) return res.status(400).json({ message: 'You already reviewed this movie' });

    movie.reviews.push({ user: req.user._id, userName: req.user.name, rating, comment });

    // Update average rating
    const total = movie.reviews.reduce((sum, r) => sum + r.rating, 0);
    movie.rating = (total / movie.reviews.length).toFixed(1);
    movie.totalRatings = movie.reviews.length;

    // Add to watch history
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { watchHistory: movie._id } });

    await movie.save();
    res.json({ message: 'Review added', rating: movie.rating });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ADMIN: Create movie
router.post('/', adminAuth, async (req, res) => {
  try {
    const movie = await new Movie(req.body).save();
    res.status(201).json(movie);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ADMIN: Update movie
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ADMIN: Delete movie
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    res.json({ message: 'Movie deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
