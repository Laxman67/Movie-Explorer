const mongoose = require("mongoose");

const genreSchema = new mongoose.Schema({
  tmdbId: { type: Number, unique: true },
  name: String,
});

module.exports = mongoose.model("Genre", genreSchema);
