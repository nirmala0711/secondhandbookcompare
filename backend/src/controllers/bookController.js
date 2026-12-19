const { fetchMatchingBooks, getGoogleBooksOffers, getBookDetails } = require("../services/googleBooksService");
const { getBooksRunOffers, getBooksRunOffer } = require("../services/booksRunService");
const { getPangoBooksOffers, getPangoBooksOffer } = require("../services/pangoBooksService");
const { getGoogleBooksOffer } = require("../services/googleBooksOfferService");
const searchCache = new Map();
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_SEARCH_RESULTS = 200;

async function compareBooks(req, res) {
  try {
    const query = (req.query.q || "").trim();
    if (!query) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide book name" });
    }

    const matchingBooks = await fetchMatchingBooks(query);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || MAX_SEARCH_RESULTS, 1),
      MAX_SEARCH_RESULTS,
    );
    const cacheKey = `${query.toLowerCase()}:${limit}`;
    const cached = searchCache.get(cacheKey);
    if (cached && Date.now() - cached.createdAt < SEARCH_CACHE_TTL_MS) {
      return res.json(cached.response);
    }

    const providerResults = await Promise.allSettled([
      getGoogleBooksOffers(query, matchingBooks),
      getPangoBooksOffers(query, matchingBooks),
    ]);
    const googleBooks = providerResults[0].status === "fulfilled" ? providerResults[0].value : [];
    const pangoBooks = providerResults[1].status === "fulfilled" ? providerResults[1].value : [];
    const booksRunCandidates = [...pangoBooks, ...matchingBooks];
    const booksRunResult = await Promise.allSettled([
      getBooksRunOffers(query, booksRunCandidates),
    ]);
    const booksRunBooks = booksRunResult[0].status === "fulfilled" ? booksRunResult[0].value : [];

    const listings = [...pangoBooks, ...booksRunBooks, ...googleBooks].slice(0, limit);

    listings.sort((a, b) => a.price - b.price);
    if (listings.length > 0) {
      listings[0].isLowest = true;
    }

    const providerWarnings = {
      googleBooks: providerResults[0].status === "rejected",
      pangoBooks: providerResults[1].status === "rejected",
      booksRun: booksRunResult[0].status === "rejected",
    };
    const warnings = Object.entries(providerWarnings)
      .filter(([, failed]) => failed)
      .map(([provider]) => `${provider} provider unavailable`);

    const response = {
      success: true,
      query: query,
      totalOffers: listings.length,
      bestPrice: listings[0]?.priceFormatted || "$0.00",
      lowestPriceStore: listings[0]?.website || "",
      listings: listings,
      warnings,
    };
    searchCache.set(cacheKey, { createdAt: Date.now(), response });
    return res.json(response);
  } catch (error) {
    console.error("compareBooks error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function searchBooks(req, res) {
  return compareBooks(req, res);
}

module.exports = {
  compareBooks,
  searchBooks,
  getBookDetails,
  getBooksRunOffer,
  getPangoBooksOffer,
  getGoogleBooksOffer,
};
