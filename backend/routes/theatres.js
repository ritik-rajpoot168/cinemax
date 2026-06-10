const router = require('express').Router();
const Theatre = require('../models/Theatre');

// Haversine distance (km)
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// GET /api/theatres — optional ?lat=&lng=&city=&limit=
router.get('/', async (req, res) => {
  try {
    const { lat, lng, city, limit = 20 } = req.query;
    let query = { isActive: true };
    if (city) query.city = { $regex: city, $options: 'i' };

    let theatres = await Theatre.find(query).limit(Number(limit));

    if (lat && lng) {
      const uLat = parseFloat(lat);
      const uLng = parseFloat(lng);
      theatres = theatres
        .map(t => ({ ...t.toObject(), distance: parseFloat(haversine(uLat, uLng, t.location.lat, t.location.lng).toFixed(1)) }))
        .sort((a, b) => a.distance - b.distance);
    }

    res.json(theatres);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/theatres/:id
router.get('/:id', async (req, res) => {
  try {
    const theatre = await Theatre.findById(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found' });
    res.json(theatre);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
