/**
 * env.js – Centralised, validated environment variable access.
 * Fails fast at startup if required variables are missing.
 */
const required = [
  'MONGODB_URI',
  'JWT_SECRET',
  'ENCRYPTION_KEY',
  'ENCRYPTION_IV',
];

required.forEach((key) => {
  if (!process.env[key]) {
    console.error(`[Config] Missing required environment variable: ${key}`);
    process.exit(1);
  }
});

// Validate key lengths for AES-256
if (Buffer.from(process.env.ENCRYPTION_KEY).length !== 32) {
  console.error('[Config] ENCRYPTION_KEY must be exactly 32 bytes');
  process.exit(1);
}
if (Buffer.from(process.env.ENCRYPTION_IV).length !== 16) {
  console.error('[Config] ENCRYPTION_IV must be exactly 16 bytes');
  process.exit(1);
}

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET,
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY,
  ENCRYPTION_IV: process.env.ENCRYPTION_IV,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
  SERVER_URL: process.env.SERVER_URL || 'http://localhost:5000',
  // Set to parent domain (e.g. .sapnendra.tech) in production so all
  // subdomains share the auth cookie. Leave empty for local development.
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || '',
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  AUTH_RATE_LIMIT_MAX: parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 10,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
};
