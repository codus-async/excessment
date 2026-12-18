import { rateLimit } from "express-rate-limit";

const fifteenMinutes = 15 * 60 * 1000;

export const apiRateLimiter = rateLimit({
  windowMs: fifteenMinutes,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => req.path === "/health",
  message: {
    error: { message: "Too many requests. Please try again later." },
  },
});

export const authRateLimiter = rateLimit({
  windowMs: fifteenMinutes,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: {
      message: "Too many authentication attempts. Please try again later.",
    },
  },
});

export const passwordResetRateLimiter = rateLimit({
  windowMs: fifteenMinutes,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: {
      message: "Too many password reset attempts. Please try again later.",
    },
  },
});
