/**
 * app.js – Express application setup.
 * Configures middleware, security, and mounts API routes.
 */
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const passport = require('passport');

const { FRONTEND_URL, NODE_ENV } = require('./config/env');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const { globalRateLimiter } = require('./middleware/rateLimiter');

const app = express();

/* ─── Security Headers ───────────────────────────────────────────────────── */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: true,
    crossOriginOpenerPolicy: true,
    crossOriginResourcePolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

/* ─── CORS ───────────────────────────────────────────────────────────────── */
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

/* ─── Body / Cookie Parsing ──────────────────────────────────────────────── */
app.use(express.json({ limit: '10kb' })); // Guard against oversized payloads
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

/* ─── Passport (session-less) ────────────────────────────────────────────── */
app.use(passport.initialize());

/* ─── HTTP Request Logging ───────────────────────────────────────────────── */
if (NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}
app.use(requestLogger);

/* ─── Global Rate Limiter ────────────────────────────────────────────────── */
app.use(globalRateLimiter);

/* ─── Health Check ───────────────────────────────────────────────────────── */
app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));

/* ─── API Routes ─────────────────────────────────────────────────────────── */
app.use('/api/v1', apiRoutes);

/* ─── 404 Handler ────────────────────────────────────────────────────────── */
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

/* ─── Global Error Handler ───────────────────────────────────────────────── */
app.use(errorHandler);

module.exports = app;
