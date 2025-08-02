const Movie = require("../models/Movie");
const Genre = require("../models/Genre");
const Cast = require("../models/Cast");
const {
  fetchDiscoverMovies,
  fetchMovieDetails,
  fetchMovieCredits,
} = require("../services/tmdbService");

exports.loadMovies = async (req, res) => {
  try {
    let moviesCount = 0;
    for (let page = 1; moviesCount < 500; page++) {
      const data = await fetchDiscoverMovies(page);
      for (const m of data.results) {
        const details = await fetchMovieDetails(m.id);
        const credits = await fetchMovieCredits(m.id);

        // Save genres
        const genreIds = [];
        for (const g of details.genres) {
          let genreDoc = await Genre.findOne({ tmdbId: g.id });
          if (!genreDoc)
            genreDoc = await Genre.create({ tmdbId: g.id, name: g.name });
          genreIds.push(genreDoc._id);
        }

        // Save cast (limit to 5 for speed)
        const castIds = [];
        for (const c of credits.cast.slice(0, 5)) {
          let castDoc = await Cast.findOne({ tmdbId: c.id });
          if (!castDoc) {
            castDoc = await Cast.create({
              tmdbId: c.id,
              name: c.name,
              character: c.character,
              profile_path: c.profile_path,
            });
          }
          castIds.push(castDoc._id);
        }

        // Save movie
        await Movie.findOneAndUpdate(
          { tmdbId: m.id },
          {
            tmdbId: m.id,
            title: m.title,
            release_date: m.release_date,
            popularity: m.popularity,
            vote_average: m.vote_average,
            vote_count: m.vote_count,
            revenue: details.revenue,
            overview: m.overview,
            poster_path: m.poster_path,
            backdrop_path: m.backdrop_path,
            runtime: details.runtime,
            budget: details.budget,
            genres: genreIds,
            cast: castIds,
          },
          { upsert: true }
        );

        moviesCount++;
        if (moviesCount >= 500) break;
      }
    }
    res.json({ message: "Movies loaded successfully", count: moviesCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMovies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      year,
      genres,
      without_genres,
      sort_by = "popularity",
      order = "desc",
      search,
    } = req.query;

    const query = {};
    if (year) query.release_date = { $regex: `^${year}` };
    if (genres) query.genres = { $in: genres.split(",") };
    if (without_genres) query.genres = { $nin: without_genres.split(",") };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { "cast.name": { $regex: search, $options: "i" } },
      ];
    }

    const movies = await Movie.find(query)
      .populate("genres")
      .populate("cast")
      .sort({ [sort_by]: order === "desc" ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
