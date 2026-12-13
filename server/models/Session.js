const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ip: String,
  userAgent: String,
  browser: String,
  os: String,
  device: String,
  country: String,
  city: String,
  loginAt: {
    type: Date,
    default: Date.now
  },
  logoutAt: Date,
  lastActivity: {
    type: Date,
    default: Date.now
  },
  duration: Number, // in seconds
  sessionToken: String
});

module.exports = mongoose.model('Session', sessionSchema);
