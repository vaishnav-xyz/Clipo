/**
 * Migration script: hash all existing plaintext adminSecurityKey values.
 *
 * Run once after deploying Phase 1:
 *   node scripts/hashAdminKeys.js
 *
 * Safe to run multiple times — bcrypt hashes start with '$2a$' or '$2b$',
 * so already-hashed values are skipped.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('❌  MONGO_URI is required. Set it in server/.env');
  process.exit(1);
}

async function migrate() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Find all admins with a non-empty adminSecurityKey
    const admins = await User.find({
      role: { $in: ['admin', 'superadmin'] },
      adminSecurityKey: { $ne: '' }
    }).select('+adminSecurityKey');

    let hashed = 0;
    let skipped = 0;

    for (const admin of admins) {
      if (!admin.adminSecurityKey) {
        skipped++;
        continue;
      }

      // Skip if already a bcrypt hash
      if (admin.adminSecurityKey.startsWith('$2a$') || admin.adminSecurityKey.startsWith('$2b$')) {
        console.log(`  ⏩ ${admin.email} — already hashed, skipping`);
        skipped++;
        continue;
      }

      const hashedKey = await bcrypt.hash(admin.adminSecurityKey, 12);
      await User.updateOne(
        { _id: admin._id },
        { adminSecurityKey: hashedKey, $inc: { tokenVersion: 1 } }
      );
      console.log(`  ✅ ${admin.email} — key hashed`);
      hashed++;
    }

    console.log(`\nDone: ${hashed} hashed, ${skipped} skipped.`);
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err.message);
    process.exit(1);
  }
}

migrate();
