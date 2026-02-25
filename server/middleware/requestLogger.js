/**
 * requestLogger.js – Lightweight request logging middleware.
 * Logs method, URL, IP, and response time without exposing sensitive payloads.
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO';
    const ip = req.headers['x-forwarded-for'] || req.ip || 'unknown';
    console.log(
      `[${level}] ${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms – ${ip}`
    );
  });

  next();
};

module.exports = requestLogger;
