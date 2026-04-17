const express = require("express");
const router = express.Router();
const {rateLimiter}= require("../middleware/ratelimit");

const {
  createShortUrl,
  getOriginalUrl,
  deleteShortUrl,
    getUrlStats
} = require("../controller/urlController");

router.post("/shorten", rateLimiter, createShortUrl);
router.delete("/:shortUrl", rateLimiter, deleteShortUrl);
router.get("/:shortUrl/stats", rateLimiter, getUrlStats);

// 🔥 main redirect route
router.get("/:shortUrl", rateLimiter, getOriginalUrl);

module.exports = router;