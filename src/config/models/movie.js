const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  tmdbId: { type: Number, unique: true },
  title: String,
  release_date: Date,
  popularity: Number,
  vote_average: Number,
  vote_count: Number,
  revenue: Number,
  overview: String,
  poster_path: String,
  backdrop_path: String,
  runtime: Number,
  budget: Number,
  genres: [{ type: mongoose.Schema.Types.ObjectId, ref: "Genre" }],
  cast: [{ type: mongoose.Schema.Types.ObjectId, ref: "Cast" }],
});

module.exports = mongoose.model("Movie", movieSchema);
