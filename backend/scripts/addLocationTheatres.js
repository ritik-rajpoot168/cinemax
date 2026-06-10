require('dotenv').config();
const mongoose = require('mongoose');
const Theatre = require('../models/Theatre');

const theatres = [
  { name: 'PVR ICON - Phoenix Palladium', address: 'Phoenix Palladium, Lower Parel', city: 'Mumbai', state: 'Maharashtra', pincode: '400013', location: { lat: 18.9946, lng: 72.8258 }, amenities: ['IMAX', 'Recliner', 'Food Court', 'Parking'], screens: 7, rating: 4.6, totalReviews: 5100 },
  { name: 'INOX Megaplex - Inorbit Mall', address: 'Inorbit Mall, Malad West', city: 'Mumbai', state: 'Maharashtra', pincode: '400064', location: { lat: 19.1739, lng: 72.8354 }, amenities: ['Laser', 'Food Court', 'Parking'], screens: 6, rating: 4.4, totalReviews: 3300 },
  { name: 'PVR Priya', address: 'Vasant Vihar', city: 'Delhi', state: 'Delhi', pincode: '110057', location: { lat: 28.5585, lng: 77.1595 }, amenities: ['Dolby Atmos', 'Parking', 'Food Court'], screens: 4, rating: 4.5, totalReviews: 2600 },
  { name: 'PVR ECX - Chanakyapuri', address: 'The Chanakya, Chanakyapuri', city: 'Delhi', state: 'Delhi', pincode: '110021', location: { lat: 28.5846, lng: 77.1919 }, amenities: ['Luxury', 'Recliner', 'Parking'], screens: 5, rating: 4.7, totalReviews: 3100 },
  { name: 'PVR Ambience Mall', address: 'Ambience Mall, NH 48', city: 'Gurugram', state: 'Haryana', pincode: '122002', location: { lat: 28.503, lng: 77.0962 }, amenities: ['IMAX', 'Parking', 'Food Court'], screens: 9, rating: 4.5, totalReviews: 4200 },
  { name: 'INOX - Worldmark Gurgaon', address: 'Worldmark, Sector 65', city: 'Gurugram', state: 'Haryana', pincode: '122018', location: { lat: 28.3974, lng: 77.0586 }, amenities: ['Recliner', 'Food Court', 'Parking'], screens: 5, rating: 4.3, totalReviews: 1400 },
  { name: 'PVR Logix City Centre', address: 'Logix City Centre Mall, Sector 32', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', location: { lat: 28.5744, lng: 77.353 }, amenities: ['IMAX', 'Parking', 'Food Court'], screens: 12, rating: 4.4, totalReviews: 3900 },
  { name: 'Cinepolis DLF Mall of India', address: 'DLF Mall of India, Sector 18', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', location: { lat: 28.5672, lng: 77.3211 }, amenities: ['4DX', 'Parking', 'Food Court'], screens: 7, rating: 4.3, totalReviews: 2800 },
  { name: 'PVR VR Bengaluru', address: 'VR Bengaluru, Whitefield Main Road', city: 'Bangalore', state: 'Karnataka', pincode: '560048', location: { lat: 12.9963, lng: 77.6951 }, amenities: ['IMAX', 'Food Court', 'Parking'], screens: 9, rating: 4.5, totalReviews: 3600 },
  { name: 'INOX Mantri Square', address: 'Mantri Square Mall, Malleswaram', city: 'Bangalore', state: 'Karnataka', pincode: '560003', location: { lat: 13.0289, lng: 77.5713 }, amenities: ['Dolby', 'Food Court', 'Parking'], screens: 6, rating: 4.2, totalReviews: 2100 },
  { name: 'PVR Nexus Vijaya Mall', address: 'Nexus Vijaya Mall, Vadapalani', city: 'Chennai', state: 'Tamil Nadu', pincode: '600026', location: { lat: 13.0518, lng: 80.2121 }, amenities: ['IMAX', 'Parking', 'Food Court'], screens: 7, rating: 4.4, totalReviews: 2200 },
  { name: 'SPI Palazzo', address: 'Forum Vijaya Mall, Vadapalani', city: 'Chennai', state: 'Tamil Nadu', pincode: '600026', location: { lat: 13.0498, lng: 80.2093 }, amenities: ['Luxury', 'Food Court', 'Parking'], screens: 9, rating: 4.6, totalReviews: 3300 },
  { name: 'AMB Cinemas', address: 'Gachibowli - Miyapur Road', city: 'Hyderabad', state: 'Telangana', pincode: '500084', location: { lat: 17.4575, lng: 78.3634 }, amenities: ['Laser', 'Recliner', 'Food Court', 'Parking'], screens: 7, rating: 4.7, totalReviews: 5400 },
  { name: 'PVR Next Galleria', address: 'Next Galleria Mall, Panjagutta', city: 'Hyderabad', state: 'Telangana', pincode: '500082', location: { lat: 17.4266, lng: 78.4524 }, amenities: ['Parking', 'Food Court', 'Dolby'], screens: 6, rating: 4.3, totalReviews: 2600 },
  { name: 'PVR Phoenix Marketcity Pune', address: 'Phoenix Marketcity, Viman Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411014', location: { lat: 18.5616, lng: 73.9169 }, amenities: ['IMAX', 'Parking', 'Food Court'], screens: 9, rating: 4.4, totalReviews: 3100 },
  { name: 'Cinepolis Seasons Mall', address: 'Seasons Mall, Hadapsar', city: 'Pune', state: 'Maharashtra', pincode: '411028', location: { lat: 18.5195, lng: 73.931 }, amenities: ['4DX', 'Food Court', 'Parking'], screens: 6, rating: 4.2, totalReviews: 1900 },
  { name: 'INOX Quest Mall', address: 'Quest Mall, Ballygunge', city: 'Kolkata', state: 'West Bengal', pincode: '700017', location: { lat: 22.5388, lng: 88.3656 }, amenities: ['Luxury', 'Food Court', 'Parking'], screens: 6, rating: 4.4, totalReviews: 2700 },
  { name: 'PVR Mani Square', address: 'Mani Square Mall, Kankurgachi', city: 'Kolkata', state: 'West Bengal', pincode: '700054', location: { lat: 22.5776, lng: 88.4007 }, amenities: ['Parking', 'Food Court', 'Dolby'], screens: 5, rating: 4.2, totalReviews: 1600 },
  { name: 'PVR Acropolis Mall', address: 'Acropolis Mall, Thaltej', city: 'Ahmedabad', state: 'Gujarat', pincode: '380054', location: { lat: 23.0525, lng: 72.5173 }, amenities: ['Parking', 'Food Court', 'Recliner'], screens: 6, rating: 4.3, totalReviews: 1800 },
  { name: 'INOX GT Central', address: 'GT Central Mall, Malviya Nagar', city: 'Jaipur', state: 'Rajasthan', pincode: '302017', location: { lat: 26.8542, lng: 75.8061 }, amenities: ['Parking', 'Food Court', 'Dolby'], screens: 5, rating: 4.2, totalReviews: 1500 },
];

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }

  await mongoose.connect(process.env.MONGO_URI);

  let inserted = 0;
  let updated = 0;

  for (const theatre of theatres) {
    const result = await Theatre.updateOne(
      { name: theatre.name, city: theatre.city },
      { $set: { ...theatre, isActive: true } },
      { upsert: true }
    );

    if (result.upsertedCount) inserted += 1;
    else if (result.modifiedCount) updated += 1;
  }

  const total = await Theatre.countDocuments({ isActive: true });
  const cities = await Theatre.distinct('city', { isActive: true });

  console.log(`Theatres inserted: ${inserted}`);
  console.log(`Theatres updated: ${updated}`);
  console.log(`Active theatres: ${total}`);
  console.log(`Cities: ${cities.sort().join(', ')}`);

  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  mongoose.disconnect().finally(() => process.exit(1));
});
