const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const User = require('../models/User');
const ChatSession = require('../models/ChatSession');
const SystemConfig = require('../models/SystemConfig');
const ModerationLog = require('../models/ModerationLog');
const SecurityLog = require('../models/SecurityLog');
const APIUsage = require('../models/APIUsage');
const Report = require('../models/Report');
const Analytics = require('../models/Analytics');
const { updateDailyAnalytics } = require('../utils/analyticsAggregator');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const { validate, validateParamId, escapeRegex } = require('../middleware/validate');
const config = require('../api.config');

// ── Zod Schemas ──────────────────────────────────────────────────────

const adminLoginSchema = z.object({
  email: z.string().trim().email('Invalid email format').max(254),
  password: z.string().min(1, 'Security key is required').max(256),
});

const usersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  search: z.string().max(200).optional().default(''),
  role: z.enum(['user', 'moderator', 'admin', 'superadmin']).optional(),
  status: z.enum(['active', 'banned', 'muted', 'suspended']).optional(),
});

const userActionSchema = z.object({
  action: z.enum(['ban', 'unban', 'mute', 'role']),
  value: z.union([z.string().max(50), z.number().int().min(1).max(365)]).optional(),
  reason: z.string().max(500).optional(),
});

const chatsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  userId: z.string().refine(
    (val) => !val || mongoose.Types.ObjectId.isValid(val),
    { message: 'Invalid userId format' }
  ).optional(),
  search: z.string().max(200).optional().default(''),
});

const reportPatchSchema = z.object({
  status: z.enum(['pending', 'resolved', 'dismissed']),
  adminNote: z.string().max(1000).optional(),
});

const configPatchSchema = z.object({
  notificationText: z.string().max(500).optional(),
  isNotificationActive: z.boolean().optional(),
  notificationTargetUrl: z.string().url().max(2048).optional().or(z.literal('')),
});

const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).optional().default(7),
});

const generateToken = (user) => {
  return jwt.sign(
    { userId: user._id, tokenVersion: user.tokenVersion || 0 },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiresIn }
  );
};

// Rate limit admin login: 5 attempts per 15 minutes per IP+email
const adminLoginLimiter = rateLimit({
  windowMs: config.limits.rate.adminLogin.windowMs,
  max: config.limits.rate.adminLogin.max,
  keyGenerator: (req) => {
    const email = (req.body.email || '').toLowerCase().trim();
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    return `admin_login:${ip}:${email}`;
  },
  handler: (req, res) => {
    res.status(429).json({ message: 'Too many login attempts. Please try again later.' });
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: false, // Custom keyGenerator already handles IP safely
});

// PUBLIC: Admin login (rate limited)
router.post('/login', adminLoginLimiter, validate(adminLoginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase(),
      role: { $in: ['admin', 'superadmin'] }
    }).select('+adminSecurityKey');

    if (!user || !user.adminSecurityKey) {
      // Log failed attempt
      SecurityLog.create({
        event: 'login_failed',
        details: 'Admin login: unknown email or non-admin',
        ip: req.trackingData?.ip,
        userAgent: req.trackingData?.userAgent
      }).catch(err => console.error('SecurityLog write error:', err));
      return res.status(401).json({ message: 'Invalid Admin credentials' });
    }

    // Compare using bcrypt (admin keys are now hashed)
    const isMatch = await bcrypt.compare(password, user.adminSecurityKey);
    if (!isMatch) {
      SecurityLog.create({
        event: 'login_failed',
        userId: user._id,
        details: 'Admin login: wrong security key',
        ip: req.trackingData?.ip,
        userAgent: req.trackingData?.userAgent
      }).catch(err => console.error('SecurityLog write error:', err));
      return res.status(401).json({ message: 'Invalid Admin credentials' });
    }

    // Check ban status
    if (user.status === 'banned') {
      return res.status(403).json({ message: 'Account has been banned.' });
    }

    const token = generateToken(user);

    SecurityLog.create({
      event: 'login_success',
      userId: user._id,
      details: 'Admin login',
      ip: req.trackingData?.ip,
      userAgent: req.trackingData?.userAgent
    }).catch(err => console.error('SecurityLog write error:', err));

    res.json({ message: 'Admin access granted', token, user: user.toJSON() });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ message: 'Server error during admin login' });
  }
});

// PROTECTED: Admin routes
router.use(auth, adminAuth);

// GET /api/admin/stats - Enhanced real-time stats
router.get('/stats', async (req, res) => {
  try {
    // Background analytics update
    updateDailyAnalytics().catch(() => null);
    const [totalUsers, totalSessions, bannedUsers, pendingReports] = await Promise.all([
      User.countDocuments(),
      ChatSession.countDocuments(),
      User.countDocuments({ status: 'banned' }),
      Report.countDocuments({ status: 'pending' })
    ]);

    const usageStats = await APIUsage.aggregate([
      { $group: { 
          _id: null, 
          totalTokens: { $sum: '$totalTokens' }, 
          totalCost: { $sum: '$estimatedCost' },
          avgResponseTime: { $avg: '$responseTime' },
          totalRequests: { $sum: 1 }
      }}
    ]);

    const flaggedPrompts = await ModerationLog.countDocuments({ riskLevel: { $in: ['critical', 'dangerous'] } });

    const stats = usageStats[0] || { totalTokens: 0, totalCost: 0, avgResponseTime: 0, totalRequests: 0 };

    res.json({
      stats: {
        totalUsers,
        totalSessions,
        totalTokens: stats.totalTokens,
        totalCost: stats.totalCost,
        avgResponseTime: stats.avgResponseTime,
        totalRequests: stats.totalRequests,
        flaggedPrompts,
        pendingReports,
        bannedUsers,
        onlineNow: req.app.get('onlineUsersCount') || 0
      }
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ message: 'Failed to fetch admin stats' });
  }
});

// GET /api/admin/users - Advanced with Search & Pagination
router.get('/users', validate(usersQuerySchema, 'query'), async (req, res) => {
  try {
    const { page, limit, search, role, status } = req.query;
    const query = {};
    
    if (search) {
      const escaped = escapeRegex(search);
      query.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (status) query.status = status;

    // Explicit field whitelist — never include adminSecurityKey or password
    const userFields = 'name email avatar role status statusUntil tokenUsage chatsCount createdAt lastActive browser os device country city';

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select(userFields);

    const total = await User.countDocuments(query);

    res.json({ users, total, pages: Math.ceil(total / limit), currentPage: page });
  } catch (err) {
    console.error('Admin users error:', err);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// POST /api/admin/users/:id/action - Ban, Mute, Role Change
router.post('/users/:id/action', validateParamId, validate(userActionSchema), async (req, res) => {
  try {
    const { action, value, reason } = req.body;
    let update = {};
    let logEvent = '';

    switch (action) {
      case 'ban':
        update = { status: 'banned' };
        logEvent = 'user_ban';
        break;
      case 'unban':
        update = { status: 'active', statusUntil: null };
        logEvent = 'user_unban';
        break;
      case 'mute': {
        const muteUntil = new Date();
        muteUntil.setDate(muteUntil.getDate() + (value || 7));
        update = { status: 'muted', statusUntil: muteUntil };
        logEvent = 'user_mute';
        break;
      }
      case 'role':
        update = { role: value };
        logEvent = 'role_change';
        break;
      default:
        return res.status(400).json({ message: 'Invalid action' });
    }

    // Bump tokenVersion on ban or role change to invalidate existing tokens
    if (action === 'ban' || action === 'role') {
      update.$inc = { tokenVersion: 1 };
    }

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await SecurityLog.create({
      event: logEvent,
      userId: req.params.id,
      adminId: req.user._id,
      details: `${action.toUpperCase()} - Reason: ${reason || 'N/A'}${value ? ` - Value: ${value}` : ''}`
    });

    res.json({ message: `Action ${action} successful`, user });
  } catch (err) {
    console.error('Admin action error:', err);
    res.status(500).json({ message: 'Action failed' });
  }
});

// DELETE /api/admin/users/:id - Permanent deletion
router.delete('/users/:id', validateParamId, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(req.params.id);

    await SecurityLog.create({
      event: 'account_deleted',
      userId: req.params.id,
      adminId: req.user._id,
      details: 'PERMANENT DELETION via Admin Panel'
    });

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Admin delete error:', err);
    res.status(500).json({ message: 'Deletion failed' });
  }
});

// GET /api/admin/chats - Real monitoring
router.get('/chats', validate(chatsQuerySchema, 'query'), async (req, res) => {
  try {
    const { page, limit, userId, search } = req.query;
    let query = userId ? { userId } : {};
    
    if (search) {
      const escaped = escapeRegex(search);
      query.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { subject: { $regex: escaped, $options: 'i' } }
      ];
    }

    const chats = await ChatSession.find(query)
      .populate('userId', 'name email avatar')
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ChatSession.countDocuments(query);
    res.json({ chats, total });
  } catch (err) {
    console.error('Admin chats error:', err);
    res.status(500).json({ message: 'Failed to fetch chats' });
  }
});

// DELETE /api/admin/chats/:id - Admin delete chat
router.delete('/chats/:id', validateParamId, async (req, res) => {
  try {
    await ChatSession.findByIdAndDelete(req.params.id);
    res.json({ message: 'Chat deleted successfully' });
  } catch (err) {
    console.error('Admin delete chat error:', err);
    res.status(500).json({ message: 'Failed to delete chat' });
  }
});

// GET /api/admin/analytics - Real data for charts
router.get('/analytics', validate(analyticsQuerySchema, 'query'), async (req, res) => {
  try {
    const { days } = req.query;
    const analyticsMap = new Map();
    
    // Initialize last N days with 0 data
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      analyticsMap.set(d.getTime(), {
        date: d,
        activeUsers: 0, newUsers: 0, totalChats: 0,
        totalMessages: 0, totalTokens: 0, totalCost: 0,
        avgResponseTime: 0, moderationEvents: 0, topCountries: []
      });
    }

    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);
    dateLimit.setHours(0, 0, 0, 0);

    const dbAnalytics = await Analytics.find({ date: { $gte: dateLimit } }).sort({ date: 1 });
    
    dbAnalytics.forEach(item => {
      const time = new Date(item.date).getTime();
      if (analyticsMap.has(time)) {
        analyticsMap.set(time, item);
      }
    });

    res.json({ analytics: Array.from(analyticsMap.values()) });
  } catch (err) {
    console.error('Admin analytics error:', err);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

// GET /api/admin/moderation/logs - Real-time logs
router.get('/moderation/logs', async (req, res) => {
  try {
    const logs = await ModerationLog.find()
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(50);
    res.json({ logs });
  } catch (err) {
    console.error('Admin moderation logs error:', err);
    res.status(500).json({ message: 'Failed to fetch moderation logs' });
  }
});

// GET /api/admin/security/logs - Audit logs
router.get('/security/logs', async (req, res) => {
  try {
    const logs = await SecurityLog.find()
      .populate('userId', 'name email')
      .populate('adminId', 'name email')
      .sort({ timestamp: -1 })
      .limit(100);
    res.json({ logs });
  } catch (err) {
    console.error('Admin security logs error:', err);
    res.status(500).json({ message: 'Failed to fetch security logs' });
  }
});

// GET /api/admin/reports
router.get('/reports', async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporterId', 'name email')
      .populate('resolvedBy', 'name email')
      .sort({ timestamp: -1 });
    res.json({ reports });
  } catch (err) {
    console.error('Admin reports error:', err);
    res.status(500).json({ message: 'Failed to fetch reports' });
  }
});

// PATCH /api/admin/reports/:id
router.patch('/reports/:id', validateParamId, validate(reportPatchSchema), async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, adminNote, resolvedBy: req.user._id },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json({ message: 'Report updated', report });
  } catch (err) {
    console.error('Admin report update error:', err);
    res.status(500).json({ message: 'Update failed' });
  }
});

// GET /api/admin/config
router.get('/config', async (req, res) => {
  try {
    let cfg = await SystemConfig.findOne({ configKey: 'global' });
    if (!cfg) cfg = await SystemConfig.create({ configKey: 'global' });
    res.json({ config: cfg });
  } catch (err) {
    console.error('Admin config get error:', err);
    res.status(500).json({ message: 'Failed to fetch config' });
  }
});

// PATCH /api/admin/config — whitelist fields only
router.patch('/config', validate(configPatchSchema), async (req, res) => {
  try {
    const updateData = { updatedAt: Date.now() };

    // Only pick validated fields from the request
    const { notificationText, isNotificationActive, notificationTargetUrl } = req.body;
    if (notificationText !== undefined) updateData.notificationText = notificationText;
    if (isNotificationActive !== undefined) updateData.isNotificationActive = isNotificationActive;
    if (notificationTargetUrl !== undefined) updateData.notificationTargetUrl = notificationTargetUrl;

    const cfg = await SystemConfig.findOneAndUpdate(
      { configKey: 'global' },
      updateData,
      { new: true, upsert: true }
    );
    res.json({ message: 'Config updated', config: cfg });
  } catch (err) {
    console.error('Admin config update error:', err);
    res.status(500).json({ message: 'Update failed' });
  }
});

module.exports = router;
