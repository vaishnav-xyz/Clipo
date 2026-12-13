const mongoose = require('mongoose');

const moderationLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: String,
  role: String, // 'user' or 'assistant'
  category: [String], // NSFW, Hate, etc.
  riskScore: {
    type: Number,
    min: 0,
    max: 1
  },
  riskLevel: {
    type: String,
    enum: ['safe', 'suspicious', 'dangerous', 'critical'],
    default: 'safe'
  },
  actionTaken: {
    type: String,
    enum: ['none', 'warned', 'muted', 'suspended', 'banned', 'flagged', 'auto_ban', 'auto_mute', 'auto_flagged'],
    default: 'none'
  },
  reason: String,
  moderatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // if manual action
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  metadata: mongoose.Schema.Types.Mixed
});

moderationLogSchema.index({ userId: 1, timestamp: -1 });
moderationLogSchema.index({ riskLevel: 1 });

module.exports = mongoose.model('ModerationLog', moderationLogSchema);
