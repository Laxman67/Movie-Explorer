const express = require("express");
const router = express.Router();
const { loadMovies, getMovies } = require("../controllers/movieController");

router.get("/load", loadMovies); // Fetch + store 500 movies
router.get("/", getMovies); // Paginated & filterable movie list

module.exports = router;
