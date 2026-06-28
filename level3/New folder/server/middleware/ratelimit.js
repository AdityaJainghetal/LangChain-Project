import { redis } from "../index.js";

const rateLimitter = async (req, res, next) => {
  try {
    const ip = req.ip;
    const key = `ratelimit:${ip}`;
    const requestCount = await redis.incr(key);
    if (requestCount === 1) {
      await redis.expire(key, 60); // Set expiration time to 60 seconds
    }
    if (requestCount > 5) {
      return res.status(429).json({ message: "Too many requests. Please try again later." });
    }
    next();
  } catch (err) {
    console.error("❌ Rate Limiting Error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export default rateLimitter;