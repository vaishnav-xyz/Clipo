const mongoose = require('mongoose');

const securityLogSchema = new mongoose.Schema({
  event: {
    type: String,
    required: true,
    enum: [
      'login_success', 'login_failed', 'logout',
      'password_change', 'role_change', 'account_deleted',
      'ip_change', 'suspicious_activity',
      'ban_user', 'unban_user',
      'user_ban', 'user_unban', 'user_mute',
      'admin_action', 'auto_ban',
      'google_login', 'register',
      'token_version_bump',
      'llm_provider_added', 'llm_provider_updated',
      'llm_provider_deleted', 'llm_provider_activated',
      'llm_provider_test_failed'
    ]
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  details: String,
  ip: String,
  userAgent: String,
  location: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  metadata: mongoose.Schema.Types.Mixed
});

securityLogSchema.index({ userId: 1, timestamp: -1 });
securityLogSchema.index({ event: 1 });

module.exports = mongoose.model('SecurityLog', securityLogSchema);
