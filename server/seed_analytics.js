const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Analytics = require('./models/Analytics');
const User = require('./models/User');
const ModerationLog = require('./models/ModerationLog');
const SecurityLog = require('./models/SecurityLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/clipo';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const adminUser = await User.findOne({ role: 'admin' });
    const normalUser = await User.findOne({ role: 'user' });

    // Create data for the last 14 days
    for (let i = 14; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const activeUsers = Math.floor(Math.random() * 50) + 10;
      const newUsers = Math.floor(Math.random() * 10) + 2;
      const totalChats = Math.floor(Math.random() * 30) + 5;
      const totalMessages = totalChats * 10;
      const totalTokens = totalMessages * 400;
      const totalCost = (totalTokens / 1000) * 0.002;
      const avgResponseTime = Math.floor(Math.random() * 1000) + 500;
      const moderationEvents = Math.floor(Math.random() * 3);

      await Analytics.findOneAndUpdate(
        { date },
        {
          activeUsers,
          newUsers,
          totalChats,
          totalMessages,
          totalTokens,
          totalCost,
          avgResponseTime,
          moderationEvents,
          topCountries: [
            { country: 'USA', count: Math.floor(activeUsers * 0.6) },
            { country: 'India', count: Math.floor(activeUsers * 0.3) },
            { country: 'UK', count: Math.floor(activeUsers * 0.1) }
          ]
        },
        { upsert: true, new: true }
      );

      // Seed some moderation logs
      if (i % 3 === 0 && normalUser) {
        await ModerationLog.create({
          userId: normalUser._id,
          content: 'This is a test flagged message for moderation demo.',
          riskLevel: i % 6 === 0 ? 'critical' : 'dangerous',
          category: ['harassment', 'spam'],
          actionTaken: i % 6 === 0 ? 'auto_ban' : 'flagged',
          timestamp: date
        });
      }

      // Seed some security logs
      if (i % 2 === 0 && adminUser) {
        await SecurityLog.create({
          event: 'admin_action',
          userId: normalUser?._id,
          adminId: adminUser._id,
          details: `Seeded test action for day ${i}`,
          timestamp: date
        });
      }

      console.log(`Seeded data for ${date.toDateString()}`);
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
