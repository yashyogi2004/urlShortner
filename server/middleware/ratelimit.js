const {client} = require("../db/redisConnection");

const rateLimiter = async (req, res, next) => {
  try {
    const ip =
      req.headers["x-forwarded-for"] ||
      req.socket.remoteAddress;

    const key = `rate:${ip}`;

    const requests = await client.incr(key);

    // first request → set expiry
    if (requests === 1) {
      await client.expire(key, 60); // 60 sec window
    }

    if (requests > 100) {
      return res.status(429).json({
        error: "Too many requests. Try again later."
      });
    }

    next();

  } catch (err) {
    console.error("Rate limiter error:", err);
    next(); // fail open (important)
  }
};

module.exports = { rateLimiter };