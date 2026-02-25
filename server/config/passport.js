/**
 * passport.js – Passport.js configuration with Google OAuth2 strategy.
 */
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const User = require('../models/User');
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SERVER_URL } = require('./env');

passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      callbackURL: `${SERVER_URL}/api/v1/auth/google/callback`,
      scope: ['profile', 'email'],
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const name = profile.displayName || profile.name?.givenName || email?.split('@')[0] || 'Google User';
        const avatar = profile.photos?.[0]?.value ?? null;
        const googleId = profile.id;

        if (!email) {
          return done(new Error('No email found in Google profile'), null);
        }

        // Check if user already exists by googleId
        let user = await User.findOne({ googleId }).select('+googleId');

        if (user) {
          return done(null, user);
        }

        // Check if user exists with same email (link accounts)
        user = await User.findOne({ email });

        if (user) {
          // Link Google to existing account
          user.googleId = googleId;
          user.authProvider = 'google';
          if (avatar && !user.avatar) user.avatar = avatar;
          await user.save();
          return done(null, user);
        }

        // Create new user via Google OAuth
        user = await User.create({
          name,
          email,
          googleId,
          avatar,
          authProvider: 'google',
        });

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;
