const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../api.config');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.auth.jwtSecret);

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // ── Token version check ──
    if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({ message: 'Token has been revoked' });
    }

    // ── Account status enforcement ──
    if (user.status === 'banned') {
      return res.status(403).json({
        message: 'Your account has been permanently banned.',
        status: 'banned'
      });
    }

    if (user.status === 'suspended') {
      if (user.statusUntil && user.statusUntil > new Date()) {
        return res.status(403).json({
          message: 'Your account is temporarily suspended.',
          status: 'suspended',
          until: user.statusUntil
        });
      }
      // Auto-reset expired suspension
      user.status = 'active';
      user.statusUntil = null;
      await user.save();
    }

    if (user.status === 'muted') {
      if (user.statusUntil && user.statusUntil > new Date()) {
        // Muted users can read, but we attach the flag for route-level blocking
        req.userMuted = true;
        req.mutedUntil = user.statusUntil;
      } else {
        // Auto-reset expired mute
        user.status = 'active';
        user.statusUntil = null;
        await user.save();
      }
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(401).json({ message: 'Invalid token' });
  }
};

/**
 * Middleware to block muted users on write operations (POST/PUT on chat routes).
 * Apply after authMiddleware on routes that should block muted users.
 */
const blockMuted = (req, res, next) => {
  if (req.userMuted) {
    return res.status(403).json({
      message: 'Your account is muted. You cannot send messages.',
      status: 'muted',
      until: req.mutedUntil
    });
  }
  next();
};

module.exports = authMiddleware;
module.exports.blockMuted = blockMuted;
