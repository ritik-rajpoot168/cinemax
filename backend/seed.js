require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Theatre = require('./models/Theatre');

const movies = [
  {
    title: "Inception",
    description: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    genre: ["Action", "Sci-Fi", "Thriller"],
    language: ["English"],
    director: "Christopher Nolan",
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    duration: 148,
    releaseDate: new Date("2010-07-16"),
    posterUrl: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
    rating: 8.8,
    status: "now_showing",
    featured: true,
    ageRating: "PG-13",
    showTimes: [
      { date: new Date(Date.now() + 86400000), time: "10:30 AM", hall: "Hall A", totalSeats: 80, price: 12, format: "IMAX" },
      { date: new Date(Date.now() + 86400000), time: "2:00 PM", hall: "Hall B", totalSeats: 80, price: 10, format: "2D" },
      { date: new Date(Date.now() + 86400000), time: "7:00 PM", hall: "Hall C", totalSeats: 80, price: 14, format: "3D" },
    ]
  },
  {
    title: "Interstellar",
    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    genre: ["Sci-Fi", "Drama", "Adventure"],
    language: ["English"],
    director: "Christopher Nolan",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    duration: 169,
    releaseDate: new Date("2014-11-07"),
    posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIe.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    rating: 8.6,
    status: "now_showing",
    featured: true,
    ageRating: "PG",
    showTimes: [
      { date: new Date(Date.now() + 86400000), time: "11:00 AM", hall: "Hall A", totalSeats: 80, price: 12, format: "IMAX" },
      { date: new Date(Date.now() + 86400000), time: "4:00 PM", hall: "Hall B", totalSeats: 80, price: 10, format: "2D" },
    ]
  },
  {
    title: "The Dark Knight",
    description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    genre: ["Action", "Crime", "Drama"],
    language: ["English"],
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    duration: 152,
    releaseDate: new Date("2008-07-18"),
    posterUrl: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    rating: 9.0,
    status: "now_showing",
    featured: false,
    ageRating: "PG-13",
    showTimes: [
      { date: new Date(Date.now() + 86400000), time: "6:00 PM", hall: "Hall A", totalSeats: 80, price: 12, format: "2D" },
      { date: new Date(Date.now() + 86400000), time: "9:00 PM", hall: "Hall C", totalSeats: 80, price: 14, format: "IMAX" },
    ]
  },
  {
    title: "Avengers: Endgame",
    description: "After the devastating events of Avengers: Infinity War, the universe is in ruins. The Avengers assemble once more in order to reverse Thanos' actions.",
    genre: ["Action", "Adventure", "Sci-Fi"],
    language: ["English"],
    director: "Anthony Russo, Joe Russo",
    cast: ["Robert Downey Jr.", "Chris Evans", "Mark Ruffalo"],
    duration: 181,
    releaseDate: new Date("2019-04-26"),
    posterUrl: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
    rating: 8.4,
    status: "now_showing",
    featured: true,
    ageRating: "PG-13",
    showTimes: [
      { date: new Date(Date.now() + 86400000), time: "12:00 PM", hall: "Hall B", totalSeats: 80, price: 15, format: "IMAX" },
      { date: new Date(Date.now() + 86400000), time: "5:30 PM", hall: "Hall A", totalSeats: 80, price: 12, format: "3D" },
    ]
  },
  {
    title: "Dune: Part Two",
    description: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    genre: ["Sci-Fi", "Adventure", "Drama"],
    language: ["English"],
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    duration: 166,
    releaseDate: new Date("2024-03-01"),
    posterUrl: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/ygOZowKOdHAdJBRKSECBGHDLq6j.jpg",
    rating: 8.5,
    status: "coming_soon",
    featured: false,
    ageRating: "PG-13",
    showTimes: []
  },
  {
    title: "Oppenheimer",
    description: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
    genre: ["Biography", "Drama", "History"],
    language: ["English"],
    director: "Christopher Nolan",
    cast: ["Cillian Murphy", "Emily Blunt", "Matt Damon", "Robert Downey Jr."],
    duration: 180,
    releaseDate: new Date("2023-07-21"),
    posterUrl: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/rLb2cwF3Pazuxaj0sRXQ037tGI1.jpg",
    rating: 8.9,
    status: "now_showing",
    featured: false,
    ageRating: "R",
    showTimes: [
      { date: new Date(Date.now() + 86400000), time: "3:00 PM", hall: "Hall B", totalSeats: 80, price: 13, format: "IMAX" },
      { date: new Date(Date.now() + 86400000), time: "8:00 PM", hall: "Hall A", totalSeats: 80, price: 10, format: "2D" },
      { date: new Date(Date.now() + 172800000), time: "1:00 PM", hall: "Hall C", totalSeats: 80, price: 13, format: "IMAX" },
    ]
  },
  {
    title: "Spider-Man: Across the Spider-Verse",
    description: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
    genre: ["Animation", "Action", "Adventure"],
    language: ["English"],
    director: "Joaquim Dos Santos",
    cast: ["Shameik Moore", "Hailee Steinfeld", "Oscar Isaac"],
    duration: 140,
    releaseDate: new Date("2023-06-02"),
    posterUrl: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
    rating: 8.7,
    status: "now_showing",
    featured: true,
    ageRating: "PG",
    showTimes: [
      { date: new Date(Date.now() + 86400000), time: "2:30 PM", hall: "Hall C", totalSeats: 80, price: 11, format: "3D" },
      { date: new Date(Date.now() + 86400000), time: "5:00 PM", hall: "Hall A", totalSeats: 80, price: 11, format: "2D" },
      { date: new Date(Date.now() + 172800000), time: "11:00 AM", hall: "Hall B", totalSeats: 80, price: 14, format: "IMAX" },
    ]
  },
  {
    title: "The Batman",
    description: "When the Riddler, a sadistic serial killer, begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption.",
    genre: ["Action", "Crime", "Drama"],
    language: ["English"],
    director: "Matt Reeves",
    cast: ["Robert Pattinson", "Zoë Kravitz", "Jeffrey Wright"],
    duration: 176,
    releaseDate: new Date("2022-03-04"),
    posterUrl: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpocon6PJNpbssDq.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/5P8SmMzSNYikXpxil6BYzJ16611.jpg",
    rating: 7.8,
    status: "coming_soon",
    featured: false,
    ageRating: "PG-13",
    showTimes: []
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Movie.deleteMany({});
  await User.deleteMany({});

  // Seed movies
  await Movie.insertMany(movies);
  console.log('✅ Movies seeded');

  // Admin user
  const adminPass = await bcrypt.hash('admin123', 12);
  await new User({ name: 'Admin', email: 'admin@cinema.com', password: adminPass, role: 'admin' }).save();

  // Regular user
  const userPass = await bcrypt.hash('user123', 12);
  await new User({ name: 'John Doe', email: 'user@cinema.com', password: userPass }).save();

  console.log('✅ Users seeded');
  console.log('👤 Admin: admin@cinema.com / admin123');
  console.log('👤 User:  user@cinema.com  / user123');


  // ── Theatres ──────────────────────────────────────────────
  await Theatre.deleteMany({});
  const theatres = [
    { name: "PVR Cinemas - Phoenix Mall", address: "Phoenix Market City, Kurla West", city: "Mumbai", state: "Maharashtra", pincode: "400070", location: { lat: 19.0728, lng: 72.8826 }, amenities: ["IMAX", "Parking", "Food Court", "Recliner"], screens: 8, rating: 4.5, totalReviews: 2341 },
    { name: "INOX - R City Mall", address: "R City Mall, LBS Marg, Ghatkopar", city: "Mumbai", state: "Maharashtra", pincode: "400086", location: { lat: 19.0860, lng: 72.9074 }, amenities: ["4DX", "Parking", "Food Court"], screens: 6, rating: 4.3, totalReviews: 1876 },
    { name: "Cinepolis - Andheri", address: "Infiniti Mall, New Link Rd, Andheri West", city: "Mumbai", state: "Maharashtra", pincode: "400053", location: { lat: 19.1364, lng: 72.8296 }, amenities: ["Parking", "Food Court", "Recliner"], screens: 5, rating: 4.1, totalReviews: 1102 },
    { name: "PVR Cinemas - Select Citywalk", address: "Select Citywalk, Saket", city: "Delhi", state: "Delhi", pincode: "110017", location: { lat: 28.5289, lng: 77.2191 }, amenities: ["IMAX", "Parking", "Food Court", "Recliner", "Dolby"], screens: 9, rating: 4.6, totalReviews: 3120 },
    { name: "INOX - CP", address: "Block A, Connaught Place", city: "Delhi", state: "Delhi", pincode: "110001", location: { lat: 28.6315, lng: 77.2167 }, amenities: ["Parking", "Food Court"], screens: 4, rating: 4.0, totalReviews: 987 },
    { name: "PVR Cinemas - Forum Mall", address: "Forum Vijaya Mall, Vadapalani", city: "Chennai", state: "Tamil Nadu", pincode: "600026", location: { lat: 13.0524, lng: 80.2120 }, amenities: ["Parking", "Food Court", "IMAX"], screens: 7, rating: 4.4, totalReviews: 1543 },
    { name: "Sathyam Cinemas", address: "8, Thiru Vi Ka Rd, Royapettah", city: "Chennai", state: "Tamil Nadu", pincode: "600014", location: { lat: 13.0569, lng: 80.2620 }, amenities: ["Dolby Atmos", "Food Court", "Recliner"], screens: 10, rating: 4.7, totalReviews: 4200 },
    { name: "PVR Cinemas - Forum Shantiniketan", address: "Forum Shantiniketan Mall, Whitefield", city: "Bangalore", state: "Karnataka", pincode: "560048", location: { lat: 12.9698, lng: 77.7499 }, amenities: ["IMAX", "4DX", "Parking", "Food Court"], screens: 8, rating: 4.5, totalReviews: 2890 },
    { name: "INOX - Garuda Mall", address: "Garuda Mall, Magrath Rd", city: "Bangalore", state: "Karnataka", pincode: "560025", location: { lat: 12.9716, lng: 77.6099 }, amenities: ["Parking", "Food Court", "Recliner"], screens: 6, rating: 4.2, totalReviews: 1670 },
    { name: "Cinepolis - Fun Republic", address: "Fun Republic Mall, New Link Rd, Chakala", city: "Mumbai", state: "Maharashtra", pincode: "400093", location: { lat: 19.1197, lng: 72.8664 }, amenities: ["Parking", "Food Court"], screens: 5, rating: 4.0, totalReviews: 832 },
  ];
  await Theatre.insertMany(theatres);
  console.log('✅ Theatres seeded (10 theatres)');

  mongoose.disconnect();
}

seed().catch(console.error);

