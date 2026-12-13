const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  password: {
    type: String,
    required: function () { return !this.googleId; },
    minlength: 8,
    select: false // never returned by default
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'moderator', 'admin', 'superadmin'],
    default: 'user'
  },
  status: {
    type: String,
    enum: ['active', 'banned', 'muted', 'suspended'],
    default: 'active'
  },
  statusUntil: Date, // For temporary bans/mutes
  tokenVersion: {
    type: Number,
    default: 0
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  browser: String,
  os: String,
  device: String,
  country: String,
  city: String,
  timezone: String,
  screenSize: String,
  tokenUsage: {
    total: { type: Number, default: 0 },
    today: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
  },
  chatsCount: { type: Number, default: 0 },
  customInstructions: {
    whatToKnow: { type: String, maxlength: 1500, default: '' },
    howToRespond: { type: String, maxlength: 1500, default: '' }
  },
  adminSecurityKey: {
    type: String,
    default: '',
    select: false // never returned by default
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ lastActive: -1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  if (!this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Safe JSON output — explicit whitelist of fields
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  return {
    _id: obj._id,
    name: obj.name,
    email: obj.email,
    avatar: obj.avatar,
    role: obj.role,
    status: obj.status,
    statusUntil: obj.statusUntil,
    tokenUsage: obj.tokenUsage,
    chatsCount: obj.chatsCount,
    customInstructions: obj.customInstructions || { whatToKnow: '', howToRespond: '' },
    createdAt: obj.createdAt,
    lastActive: obj.lastActive,
  };
};

module.exports = mongoose.model('User', userSchema);
