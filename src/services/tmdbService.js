const axios = require("axios");
const {
  discoverFallback,
  detailsFallback,
  creditsFallback,
} = require("../utils/fallbackData");

const API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

async function fetchDiscoverMovies(page = 1) {
  try {
    const { data } = await axios.get(`${BASE_URL}/discover/movie`, {
      params: { api_key: API_KEY, page },
    });
    return data;
  } catch (err) {
    console.warn("⚠️ Using fallback discover data");
    return discoverFallback;
  }
}

async function fetchMovieDetails(id) {
  try {
    const { data } = await axios.get(`${BASE_URL}/movie/${id}`, {
      params: { api_key: API_KEY },
    });
    return data;
  } catch (err) {
    console.warn(`⚠️ Using fallback details for movie ${id}`);
    return detailsFallback.find((m) => m.id === id);
  }
}

async function fetchMovieCredits(id) {
  try {
    const { data } = await axios.get(`${BASE_URL}/movie/${id}/credits`, {
      params: { api_key: API_KEY },
    });
    return data;
  } catch (err) {
    console.warn(`⚠️ Using fallback credits for movie ${id}`);
    return creditsFallback.find((c) => c.id === id);
  }
}

module.exports = { fetchDiscoverMovies, fetchMovieDetails, fetchMovieCredits };
