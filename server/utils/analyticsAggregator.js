const User = require('../models/User');
const ChatSession = require('../models/ChatSession');
const APIUsage = require('../models/APIUsage');
const ModerationLog = require('../models/ModerationLog');
const Analytics = require('../models/Analytics');

async function updateDailyAnalytics(date = new Date()) {
  try {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Active Users (Users who logged in or had activity today)
    const activeUsers = await User.countDocuments({
      lastActive: { $gte: startOfDay, $lte: endOfDay }
    });

    // New Users
    const newUsers = await User.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    // Total Chats created today
    const totalChats = await ChatSession.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    // Usage metrics from APIUsage
    const usageStats = await APIUsage.aggregate([
      { $match: { timestamp: { $gte: startOfDay, $lte: endOfDay } } },
      { $group: {
          _id: null,
          totalTokens: { $sum: '$totalTokens' },
          totalCost: { $sum: '$estimatedCost' },
          avgResponseTime: { $avg: '$responseTime' },
          count: { $sum: 1 }
      }}
    ]);

    const stats = usageStats[0] || { totalTokens: 0, totalCost: 0, avgResponseTime: 0, count: 0 };

    // Moderation events
    const moderationEvents = await ModerationLog.countDocuments({
      timestamp: { $gte: startOfDay, $lte: endOfDay }
    });

    // Top Countries (from User tracking)
    const countryStats = await User.aggregate([
      { $match: { lastActive: { $gte: startOfDay, $lte: endOfDay }, country: { $ne: null } } },
      { $group: { _id: '$country', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const topCountries = countryStats.map(c => ({ country: c._id, count: c.count }));

    await Analytics.findOneAndUpdate(
      { date: startOfDay },
      {
        activeUsers,
        newUsers,
        totalChats,
        totalMessages: stats.count,
        totalTokens: stats.totalTokens,
        totalCost: stats.totalCost,
        avgResponseTime: stats.avgResponseTime,
        moderationEvents,
        topCountries
      },
      { upsert: true, new: true }
    );

    console.log(`[ANALYTICS] Updated for ${startOfDay.toDateString()}`);
  } catch (err) {
    console.error('Failed to update analytics:', err);
  }
}

module.exports = { updateDailyAnalytics };
