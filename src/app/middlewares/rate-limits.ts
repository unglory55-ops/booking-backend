import rateLimit from 'express-rate-limit';

/**
 * Глобальный базовый лимит — "фоновый".
 * 120 запросов в минуту на IP.
 */
export const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 минута
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { status: 429, message: 'Too many requests' } },
});

/**
 * Лимит для аутентификации — защита от брутфорса.
 * 5 попыток логина за 15 минут с одного IP.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      status: 429,
      message: 'Too many login attempts. Try again later.',
    },
  },
  // keyGenerator: (req) => {
  //   // можно учитывать IP + email
  //   return req.ip ?? 'unknown';
  // },
});
