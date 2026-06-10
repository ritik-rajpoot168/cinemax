const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, default: '' },
  pincode: { type: String, default: '' },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  amenities: [String], // ['Parking', 'Food Court', 'IMAX', '4DX', 'Recliner']
  screens: { type: Number, default: 3 },
  rating: { type: Number, default: 4.2, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  image: { type: String, default: '' },
  phone: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Theatre', theatreSchema);
