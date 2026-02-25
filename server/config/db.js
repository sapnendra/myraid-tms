/**
 * db.js – MongoDB connection using Mongoose.
 * Uses connection pooling defaults; retry logic handled by Mongoose.
 */
const mongoose = require('mongoose');
const { MONGODB_URI } = require('./env');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on('error', (err) => {
      console.error('[DB] Connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected. Reconnecting…');
    });
  } catch (error) {
    console.error('[DB] Initial connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
