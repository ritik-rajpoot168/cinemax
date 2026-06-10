const router = require('express').Router();
const Movie = require('../models/Movie');

// FIX: /genres MUST be registered before / to avoid Express treating 'genres' as a query match on /
// GET /api/recommendations/genres — returns all available genres
router.get('/genres', async (req, res) => {
  try {
    const movies = await Movie.find({}).select('genre');
    const allGenres = [...new Set(movies.flatMap(m => m.genre))].sort();
    res.json(allGenres);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/recommendations?genres=Action,Sci-Fi&exclude=id1,id2
router.get('/', async (req, res) => {
  try {
    const { genres, exclude, limit = 10 } = req.query;
    const parsedLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
    const genreList = genres
      ? genres.split(',').map(g => g.trim()).filter(Boolean)
      : [];

    const match = { status: 'now_showing' };
    if (exclude) {
      const excludeIds = exclude.split(',').filter(Boolean);
      if (excludeIds.length) match._id = { $nin: excludeIds };
    }

    if (!genreList.length) {
      const movies = await Movie.find(match)
        .sort({ rating: -1, criticsRating: -1, imdbRating: -1 })
        .limit(parsedLimit)
        .select('-reviews -showTimes');
      return res.json({ movies, source: 'top_rated' });
    }

    const pipeline = [
      { $match: { ...match, genre: { $in: genreList } } },
      {
        $addFields: {
          matchedGenres: { $size: { $setIntersection: ['$genre', genreList] } },
        },
      },
      { $sort: { matchedGenres: -1, rating: -1, criticsRating: -1, imdbRating: -1, title: 1 } },
      { $limit: parsedLimit },
      { $project: { reviews: 0, showTimes: 0 } },
    ];

    const movies = await Movie.aggregate(pipeline);

    res.json({ movies, source: 'genre_based' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
