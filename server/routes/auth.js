const express = require('express');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const SecurityLog = require('../models/SecurityLog');
const Session = require('../models/Session');
const authMiddleware = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const config = require('../api.config');
const crypto = require('crypto');

// ── Zod Schemas ──────────────────────────────────────────────────────

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50, 'Name must be at most 50 characters'),
  email: z.string().trim().email('Invalid email format').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128, 'Password too long'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email format').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});

const googleSchema = z.object({
  token: z.string().min(1, 'Google token is required').max(4096),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(50).optional(),
  avatar: z.string().url('Invalid avatar URL').max(2048).optional().or(z.literal('')),
  customInstructions: z.object({
    whatToKnow: z.string().max(1500).optional().default(''),
    howToRespond: z.string().max(1500).optional().default(''),
  }).optional(),
});

const googleClient = config.auth.googleClientId
  ? new OAuth2Client(config.auth.googleClientId)
  : null;

const router = express.Router();

// Generate JWT Token (includes tokenVersion for invalidation)
const generateToken = (user) => {
  return jwt.sign(
    { userId: user._id, tokenVersion: user.tokenVersion || 0 },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiresIn }
  );
};

// Hash a token for safe storage in the Session model
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};


router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // check existing user
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    // create user
    const user = await User.create({ name, email, password });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: user.toJSON()
    });

    // Log security event
    SecurityLog.create({
      event: 'register',
      userId: user._id,
      details: 'New account registered',
      ip: req.trackingData?.ip,
      userAgent: req.trackingData?.userAgent
    }).catch(err => console.error('SecurityLog write error:', err));

  } catch (err) {
    console.error('Register error:', err);
    // Handle duplicate key error from race conditions
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email already in use' });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
});


router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      // Log failed attempt
      SecurityLog.create({
        event: 'login_failed',
        details: 'Unknown email',
        ip: req.trackingData?.ip,
        userAgent: req.trackingData?.userAgent
      }).catch(err => console.error('SecurityLog write error:', err));
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check ban status before password comparison
    if (user.status === 'banned') {
      SecurityLog.create({
        event: 'login_failed',
        userId: user._id,
        details: 'Banned user login attempt',
        ip: req.trackingData?.ip,
        userAgent: req.trackingData?.userAgent
      }).catch(err => console.error('SecurityLog write error:', err));
      return res.status(403).json({ message: 'Your account has been banned.', status: 'banned' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      SecurityLog.create({
        event: 'login_failed',
        userId: user._id,
        details: 'Wrong password',
        ip: req.trackingData?.ip,
        userAgent: req.trackingData?.userAgent
      }).catch(err => console.error('SecurityLog write error:', err));
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });

    // Log security event and session
    SecurityLog.create({
      event: 'login_success',
      userId: user._id,
      details: 'Standard login',
      ip: req.trackingData?.ip,
      userAgent: req.trackingData?.userAgent
    }).catch(err => console.error('SecurityLog write error:', err));

    Session.create({
      userId: user._id,
      ip: req.trackingData?.ip,
      userAgent: req.trackingData?.userAgent,
      browser: req.trackingData?.browser,
      os: req.trackingData?.os,
      device: req.trackingData?.device,
      country: req.trackingData?.country,
      city: req.trackingData?.city,
      sessionToken: hashToken(token) // Store hash, not the raw JWT
    }).catch(err => console.error('Session write error:', err));

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/google
router.post('/google', validate(googleSchema), async (req, res) => {
  try {
    if (!googleClient) {
      return res.status(501).json({ message: 'Google login is not configured.' });
    }

    const { token } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: config.auth.googleClientId,
    });

    const payload = ticket.getPayload();
    const { email, name, sub: googleId, picture, email_verified } = payload;

    // Require verified email
    if (!email_verified) {
      return res.status(403).json({ message: 'Google account email is not verified.' });
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    if (user) {
      // Check ban status
      if (user.status === 'banned') {
        SecurityLog.create({
          event: 'login_failed',
          userId: user._id,
          details: 'Banned user Google login attempt',
          ip: req.trackingData?.ip,
          userAgent: req.trackingData?.userAgent
        }).catch(err => console.error('SecurityLog write error:', err));
        return res.status(403).json({ message: 'Your account has been banned.', status: 'banned' });
      }

      if (!user.googleId) {
        // Only link Google account if the user was originally a Google user
        // or if we can verify ownership some other way.
        // For now: only link if the existing user has no password (was already a social login)
        // This prevents account takeover via Google with a matching email.
        if (user.password) {
          return res.status(409).json({
            message: 'An account with this email already exists. Please log in with your password.'
          });
        }
        user.googleId = googleId;
        if (!user.avatar && picture) user.avatar = picture;
        await user.save();
      }
    } else {
      user = await User.create({ name, email, googleId, avatar: picture });
    }

    const jwtToken = generateToken(user);

    SecurityLog.create({
      event: 'google_login',
      userId: user._id,
      details: user.createdAt && (Date.now() - user.createdAt.getTime() < 5000)
        ? 'New account via Google' : 'Google login',
      ip: req.trackingData?.ip,
      userAgent: req.trackingData?.userAgent
    }).catch(err => console.error('SecurityLog write error:', err));

    res.status(200).json({ token: jwtToken, user: user.toJSON() });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(401).json({ message: 'Google authentication failed. Please try again.' });
  }
});

// GET current user
router.get('/me', authMiddleware, (req, res) => {
  res.json({
    user: req.user.toJSON()
  });
});

// PUT update profile
router.put('/profile', authMiddleware, validate(profileSchema), async (req, res) => {
  try {
    const { name, avatar, customInstructions } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;
    if (customInstructions !== undefined) {
      user.customInstructions = {
        whatToKnow: (customInstructions.whatToKnow || '').slice(0, 1500),
        howToRespond: (customInstructions.howToRespond || '').slice(0, 1500),
      };
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// NOTE: GET /api/auth/users has been REMOVED — it leaked all user data.
// Use admin routes for user listing.

module.exports = router;