require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }

  await mongoose.connect(process.env.MONGO_URI);

  const result = await Movie.updateMany(
    {
      status: 'coming_soon',
      releaseDate: { $lte: new Date() },
    },
    {
      $set: { status: 'now_showing' },
    }
  );

  const remaining = await Movie.countDocuments({
    status: 'coming_soon',
    releaseDate: { $lte: new Date() },
  });

  console.log(`Released movies corrected: ${result.modifiedCount}`);
  console.log(`Released movies still marked coming_soon: ${remaining}`);

  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  mongoose.disconnect().finally(() => process.exit(1));
});
