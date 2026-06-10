require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

const posters = {
  'Life of Pi': 'https://image.tmdb.org/t/p/w500/iLgRu4hhSr6V1uManX6ukDriiSc.jpg',
  'Harry Potter and the Prisoner of Azkaban': 'https://image.tmdb.org/t/p/w500/aWxwnYoe8p2d2fcxOqtvAtJ72Rw.jpg',
  "Pan's Labyrinth": 'https://image.tmdb.org/t/p/w500/2VVhikIxoztAXEDQZLOdtBsu6vf.jpg',
  'The Lord of the Rings: The Return of the King': 'https://image.tmdb.org/t/p/w500/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
  'The Shining': 'https://image.tmdb.org/t/p/w500/xazWoLealQwEgqZ89MLZklLZD3k.jpg',
  'The Exorcist': 'https://image.tmdb.org/t/p/w500/4ucLGcXVVSVnsfkGtbLY4XAius8.jpg',
  'Hereditary': 'https://image.tmdb.org/t/p/w500/4GFPuL14eXi66V96xBWY73Y9PfR.jpg',
  'A Quiet Place': 'https://image.tmdb.org/t/p/w500/nAU74GmpUk7t5iklEp3bufwDq4n.jpg',
  'Psycho': 'https://image.tmdb.org/t/p/w500/yz4QVqPx3h1hD1DfqqQkCq3rmxW.jpg',
  'Whiplash': 'https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg',
  'Amadeus': 'https://image.tmdb.org/t/p/w500/1n5VUlCqgmVax1adxGZm8oCFaKc.jpg',
  "Schindler's List": 'https://image.tmdb.org/t/p/w500/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg',
  '12 Years a Slave': 'https://image.tmdb.org/t/p/w500/xdANQijuNrJaw1HA61rDccME4Tm.jpg',
  'Gandhi': 'https://image.tmdb.org/t/p/w500/rOXftt7SluxskrFrvU7qFJa5zeN.jpg',
  'Dunkirk': 'https://image.tmdb.org/t/p/w500/b4Oe15CGLL61Ped0RAS9JpqdmCt.jpg',
  'The Lion King': 'https://image.tmdb.org/t/p/w500/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg',
  'Toy Story': 'https://image.tmdb.org/t/p/w500/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg',
  'Finding Nemo': 'https://image.tmdb.org/t/p/w500/eHuGQ10FUzK1mdOY69wF5pGgEf5.jpg',
  'Paddington 2': 'https://image.tmdb.org/t/p/w500/9vAoubhoZE8aSkUZoSfxs3UWZhO.jpg',
  '3 Idiots': 'https://image.tmdb.org/t/p/w500/66A9MqXOyVFCssoloscw79z8Tew.jpg',
  'Dangal': 'https://image.tmdb.org/t/p/w500/p2lVAcPuRPSO8Al6hDDGw0OgMi8.jpg',
};

const normalizePrice = (price, format) => {
  const base = price < 100 ? Math.round(price * 25) : price;
  if (format === 'IMAX') return Math.max(base, 350);
  if (format === '4DX') return Math.max(base, 450);
  if (format === '3D') return Math.max(base, 280);
  return Math.max(base, 180);
};

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  let posterUpdates = 0;
  for (const [title, posterUrl] of Object.entries(posters)) {
    const result = await Movie.updateOne(
      { title },
      { $set: { posterUrl, bannerUrl: posterUrl.replace('/w500/', '/original/') } },
    );
    posterUpdates += result.modifiedCount;
  }

  const movies = await Movie.find({});
  let priceUpdates = 0;
  for (const movie of movies) {
    let changed = false;
    movie.showTimes.forEach(showTime => {
      const nextPrice = normalizePrice(showTime.price, showTime.format);
      if (showTime.price !== nextPrice) {
        showTime.price = nextPrice;
        changed = true;
      }
    });
    if (changed) {
      await movie.save();
      priceUpdates += 1;
    }
  }

  const placeholdersRemaining = await Movie.countDocuments({ posterUrl: /placehold\.co/ });
  console.log(`Poster records updated: ${posterUpdates}`);
  console.log(`Movies with INR-normalized showtimes: ${priceUpdates}`);
  console.log(`Placeholder posters remaining: ${placeholdersRemaining}`);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  mongoose.disconnect();
  process.exit(1);
});
