require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

const day = 24 * 60 * 60 * 1000;
const inrBase = (price) => price < 100 ? Math.round(price * 25) : price;

const showTimes = (offset, basePrice = 10) => [
  { date: new Date(Date.now() + offset * day), time: '10:00 AM', hall: 'Preview A', totalSeats: 80, price: inrBase(basePrice), format: '2D' },
  { date: new Date(Date.now() + offset * day), time: '5:30 PM', hall: 'Preview B', totalSeats: 80, price: inrBase(basePrice) + 150, format: 'IMAX' },
  { date: new Date(Date.now() + offset * day), time: '9:45 PM', hall: 'Preview C', totalSeats: 80, price: inrBase(basePrice) + 80, format: '3D' },
];

const poster = (title, color = '111827', accent = 'ef4444') =>
  `https://placehold.co/500x750/${color}/${accent}.png?text=${encodeURIComponent(title)}`;

const future = (days) => new Date(Date.now() + days * day);

const movies = [
  {
    title: 'Avatar: Fire and Ash',
    description: 'Jake Sully and Neytiri face a new Na vi clan and a harsher side of Pandora.',
    genre: ['Sci-Fi', 'Adventure', 'Fantasy'],
    language: ['English'],
    director: 'James Cameron',
    cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver'],
    duration: 190,
    releaseDate: future(45),
    posterUrl: poster('Avatar: Fire and Ash', '0f172a', '38bdf8'),
    bannerUrl: poster('Avatar: Fire and Ash Banner', '0f172a', '38bdf8'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Sci-Fi Epic',
    totalRatings: 0,
    status: 'coming_soon',
    featured: true,
    ageRating: 'PG-13',
    showTimes: showTimes(45, 12),
  },
  {
    title: 'The Batman Part II',
    description: 'Gotham faces another wave of corruption as Batman continues his early crusade.',
    genre: ['Action', 'Crime', 'Drama'],
    language: ['English'],
    director: 'Matt Reeves',
    cast: ['Robert Pattinson'],
    duration: 165,
    releaseDate: future(75),
    posterUrl: poster('The Batman Part II', '18181b', 'dc2626'),
    bannerUrl: poster('The Batman Part II Banner', '18181b', 'dc2626'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Superhero Crime Drama',
    totalRatings: 0,
    status: 'coming_soon',
    featured: true,
    ageRating: 'PG-13',
    showTimes: showTimes(75, 12),
  },
  {
    title: 'Brahmastra Part Two: Dev',
    description: 'The Astraverse expands with Dev story and a larger clash of ancient powers.',
    genre: ['Fantasy', 'Adventure', 'Action'],
    language: ['Hindi'],
    director: 'Ayan Mukerji',
    cast: ['Ranbir Kapoor', 'Alia Bhatt'],
    duration: 165,
    releaseDate: future(55),
    posterUrl: poster('Brahmastra Part Two: Dev', '7f1d1d', 'f97316'),
    bannerUrl: poster('Brahmastra Part Two Banner', '7f1d1d', 'f97316'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Bollywood Fantasy',
    totalRatings: 0,
    status: 'coming_soon',
    featured: false,
    ageRating: 'UA',
    showTimes: showTimes(55, 10),
  },
  {
    title: 'War 2',
    description: 'A new mission pulls elite agents into a larger spy conflict across borders.',
    genre: ['Action', 'Thriller'],
    language: ['Hindi'],
    director: 'Ayan Mukerji',
    cast: ['Hrithik Roshan', 'N. T. Rama Rao Jr.', 'Kiara Advani'],
    duration: 155,
    releaseDate: future(25),
    posterUrl: poster('War 2', '1e1b4b', 'a78bfa'),
    bannerUrl: poster('War 2 Banner', '1e1b4b', 'a78bfa'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Spy Action',
    totalRatings: 0,
    status: 'coming_soon',
    featured: true,
    ageRating: 'UA',
    showTimes: showTimes(25, 11),
  },
  {
    title: 'Alpha',
    description: 'A new action chapter introduces a fresh mission in the spy universe.',
    genre: ['Action', 'Thriller', 'Adventure'],
    language: ['Hindi'],
    director: 'Shiv Rawail',
    cast: ['Alia Bhatt', 'Sharvari'],
    duration: 145,
    releaseDate: future(65),
    posterUrl: poster('Alpha', '064e3b', '86efac'),
    bannerUrl: poster('Alpha Banner', '064e3b', '86efac'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Spy Thriller',
    totalRatings: 0,
    status: 'coming_soon',
    featured: false,
    ageRating: 'UA',
    showTimes: showTimes(65, 10),
  },
  {
    title: 'Shrek 5',
    description: 'Shrek, Fiona, and Donkey return for a new fairy-tale adventure.',
    genre: ['Animation', 'Comedy', 'Family'],
    language: ['English'],
    director: 'Walt Dohrn',
    cast: ['Mike Myers', 'Eddie Murphy', 'Cameron Diaz'],
    duration: 100,
    releaseDate: future(95),
    posterUrl: poster('Shrek 5', '14532d', 'bbf7d0'),
    bannerUrl: poster('Shrek 5 Banner', '14532d', 'bbf7d0'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Family Animation',
    totalRatings: 0,
    status: 'coming_soon',
    featured: false,
    ageRating: 'U',
    showTimes: showTimes(95, 8),
  },
  {
    title: 'Toy Story 5',
    description: 'Pixar returns to Woody, Buzz, and the toys for another family adventure.',
    genre: ['Animation', 'Adventure', 'Family'],
    language: ['English'],
    director: 'Andrew Stanton',
    cast: ['Tom Hanks', 'Tim Allen'],
    duration: 100,
    releaseDate: future(110),
    posterUrl: poster('Toy Story 5', '1d4ed8', 'facc15'),
    bannerUrl: poster('Toy Story 5 Banner', '1d4ed8', 'facc15'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Family Animation',
    totalRatings: 0,
    status: 'coming_soon',
    featured: false,
    ageRating: 'U',
    showTimes: showTimes(110, 8),
  },
  {
    title: 'Spider-Man: Beyond the Spider-Verse',
    description: 'Miles Morales story continues across the multiverse after a dangerous cliffhanger.',
    genre: ['Animation', 'Action', 'Adventure'],
    language: ['English'],
    director: 'Joaquim Dos Santos',
    cast: ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac'],
    duration: 135,
    releaseDate: future(85),
    posterUrl: poster('Beyond the Spider-Verse', '581c87', 'f0abfc'),
    bannerUrl: poster('Beyond the Spider-Verse Banner', '581c87', 'f0abfc'),
    rating: 0,
    imdbRating: 0,
    criticsRating: 0,
    category: 'Upcoming Animated Superhero',
    totalRatings: 0,
    status: 'coming_soon',
    featured: true,
    ageRating: 'PG',
    showTimes: showTimes(85, 9),
  },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  let upserted = 0;
  let updated = 0;

  for (const item of movies) {
    const result = await Movie.updateOne(
      { title: item.title },
      { $set: item },
      { upsert: true },
    );
    if (result.upsertedCount) upserted += 1;
    else if (result.modifiedCount) updated += 1;
  }

  const totals = await Movie.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  console.log(`Coming soon movies inserted: ${upserted}, updated: ${updated}`);
  console.table(totals);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  mongoose.disconnect();
  process.exit(1);
});
