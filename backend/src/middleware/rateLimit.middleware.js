import rateLimit from 'express-rate-limit';

function createRateLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_IN_TESTS !== 'true',
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });
}

export const publicLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 150,
  message: 'Too many requests. Please try again later.',
});

export const submissionLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many submission attempts. Please wait a few minutes before retrying.',
});

export const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many admin login attempts. Please wait 15 minutes before trying again.',
});

export const adminApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many administrative requests. Please slow down.',
});
