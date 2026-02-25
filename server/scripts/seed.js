/**
 * seed.js – Seed realistic test tasks for a user by email.
 *
 * Usage:
 *   node scripts/seed.js <email>
 *   node scripts/seed.js sapnendra@example.com
 *
 * Options:
 *   --clear    Delete all existing tasks for the user before seeding
 *
 * Example:
 *   node scripts/seed.js sapnendra@example.com --clear
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');
const { encrypt } = require('../utils/encryption');

// ---------------------------------------------------------------------------
// Seed data — realistic tasks spread across all three statuses
// ---------------------------------------------------------------------------
const SEED_TASKS = [
  // pending
  {
    title: 'Set up project repository',
    description: 'Create a new GitHub repo, add README, .gitignore, and branch protection rules.',
    status: 'pending',
  },
  {
    title: 'Design database schema',
    description: 'Map out all collections and their relationships. Document field types and indexes.',
    status: 'pending',
  },
  {
    title: 'Write API documentation',
    description: 'Document every endpoint with request/response examples in CHANGELOG.md.',
    status: 'pending',
  },
  {
    title: 'Configure CI/CD pipeline',
    description: 'Set up GitHub Actions to run lint and tests on every pull request.',
    status: 'pending',
  },
  {
    title: 'Add rate limiting to auth routes',
    description: 'Use express-rate-limit to allow a maximum of 10 requests per 15 minutes on /auth.',
    status: 'pending',
  },
  {
    title: 'Implement password reset flow',
    description: 'Send a time-limited reset link to the user email using nodemailer.',
    status: 'pending',
  },
  {
    title: 'Add email verification on register',
    description: 'Block login until the user clicks the verification link sent on signup.',
    status: 'pending',
  },

  // in-progress
  {
    title: 'Build task dashboard UI',
    description: 'Create the main dashboard with task cards, search input, and status filter.',
    status: 'in-progress',
  },
  {
    title: 'Integrate Google OAuth',
    description: 'Use Passport.js with the Google strategy. Store googleId and avatar on the User model.',
    status: 'in-progress',
  },
  {
    title: 'Write unit tests for auth service',
    description: 'Cover register, login, and token refresh with Jest and mongodb-memory-server.',
    status: 'in-progress',
  },
  {
    title: 'Improve error handling middleware',
    description: 'Return consistent error envelopes and map Mongoose validation errors to 422.',
    status: 'in-progress',
  },
  {
    title: 'Add loading skeletons to dashboard',
    description: 'Replace the spinner with shimmer skeleton cards that match the real task card layout.',
    status: 'in-progress',
  },

  // completed
  {
    title: 'Initialise Next.js project',
    description: 'Bootstrap with create-next-app, enable App Router, configure Tailwind CSS.',
    status: 'completed',
  },
  {
    title: 'Set up Express server',
    description: 'Scaffold Express app with Helmet, CORS, cookie-parser, and dotenv.',
    status: 'completed',
  },
  {
    title: 'Connect MongoDB with Mongoose',
    description: 'Configure connection pooling and add error/disconnect listeners.',
    status: 'completed',
  },
  {
    title: 'Implement JWT authentication',
    description: 'Issue access token (15 min) and refresh token (7 days) as HTTP-only cookies.',
    status: 'completed',
  },
  {
    title: 'Create User and Task models',
    description: 'Define Mongoose schemas with validation, indexes, and a soft-delete flag on Task.',
    status: 'completed',
  },
  {
    title: 'Encrypt task descriptions at rest',
    description: 'Use AES-256-CBC via Node crypto. Encrypt on save, decrypt on read in task service.',
    status: 'completed',
  },
  {
    title: 'Deploy backend to Render',
    description: 'Link GitHub repo, set all env vars, add a build script that satisfies Render.',
    status: 'completed',
  },
  {
    title: 'Deploy frontend to Vercel',
    description: 'Set NEXT_PUBLIC_API_URL and confirm proxy.ts edge middleware works in production.',
    status: 'completed',
  },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);
  const shouldClear = args.includes('--clear');
  const email = args.find((a) => !a.startsWith('--'));

  if (!email) {
    console.error('Usage: node scripts/seed.js <email> [--clear]');
    process.exit(1);
  }

  await connectDB();

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    console.error(`No user found with email: ${email}`);
    await mongoose.disconnect();
    process.exit(1);
  }

  console.log(`User found: ${user.name || user.email} (${user._id})`);

  if (shouldClear) {
    const { deletedCount } = await Task.deleteMany({ userId: user._id });
    console.log(`Cleared ${deletedCount} existing task(s).`);
  }

  const docs = SEED_TASKS.map((t) => ({
    title: t.title,
    description: t.description ? encrypt(t.description) : '',
    status: t.status,
    userId: user._id,
    isDeleted: false,
  }));

  const inserted = await Task.insertMany(docs);
  console.log(`Seeded ${inserted.length} tasks for ${email}:`);

  const counts = inserted.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});
  Object.entries(counts).forEach(([status, count]) => {
    console.log(`  ${status}: ${count}`);
  });

  await mongoose.disconnect();
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
