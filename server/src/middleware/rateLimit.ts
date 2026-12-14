import rateLimit from 'express-rate-limit';

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'The elves are catching their breath! Too many requests, please wait a moment.',
    code: 'RATE_LIMITED',
  },
});

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI gift requests in a short time. Please wait a minute before asking the elves again.',
    code: 'AI_RATE_LIMITED',
  },
});
