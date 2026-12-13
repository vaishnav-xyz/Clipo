/**
 * Promote a user to admin with a hashed security key.
 *
 * Usage:
 *   node promote_admin.js <email> <security-key>
 *   ADMIN_EMAIL=x ADMIN_KEY=y node promote_admin.js
 *
 * The security key is bcrypt-hashed before storage.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('❌  MONGO_URI is required. Set it in server/.env');
  process.exit(1);
}

// Read from CLI args first, then env
const email = (process.argv[2] || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const key = (process.argv[3] || process.env.ADMIN_KEY || '').trim();

if (!email || !key) {
  console.error('Usage: node promote_admin.js <email> <security-key>');
  console.error('   or: ADMIN_EMAIL=x ADMIN_KEY=y node promote_admin.js');
  process.exit(1);
}

if (key.length < 12) {
  console.error('❌  Security key must be at least 12 characters.');
  process.exit(1);
}

async function promote() {
  try {
    await mongoose.connect(MONGO_URI);

    const hashedKey = await bcrypt.hash(key, 12);

    const user = await User.findOneAndUpdate(
      { email },
      {
        role: 'admin',
        adminSecurityKey: hashedKey,
        $inc: { tokenVersion: 1 } // Invalidate existing tokens
      },
      { new: true }
    );

    if (user) {
      console.log('---------------------------------------------------------');
      console.log(`✅ Success: ${user.name} (${email}) promoted to Admin.`);
      console.log('🔑 Security key has been hashed and stored.');
      console.log('---------------------------------------------------------');
      console.log('Use this email and key to access the admin login page.');
    } else {
      console.log(`❌ Error: User ${email} not found. Register a normal account first.`);
    }
    process.exit(0);
  } catch (err) {
    console.error('❌ Database connection error:', err.message);
    process.exit(1);
  }
}

promote();
