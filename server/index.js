const config = require('./api.config');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const adminRoutes = require('./routes/admin');
const reportRoutes = require('./routes/reports');
const feedbackRoutes = require('./routes/feedback');
const publicRoutes = require('./routes/public');

const http = require('http');
const { Server } = require('socket.io');
const trackingMiddleware = require('./middleware/trackingMiddleware');

require('node:dns').setDefaultResultOrder('ipv4first');

const app = express();
const server = http.createServer(app);

// ── CORS ─────────────────────────────────────────────────────────────
const isOriginAllowed = (origin) => {
  if (!origin) return true;
  if (config.cors.allowedOrigins.includes(origin)) return true;
  if (config.env === 'development') {
    try {
      const url = new URL(origin);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
        return true;
      }
    } catch (_) {}
  }
  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
};

// ── Socket.io with JWT auth ──────────────────────────────────────────
const io = new Server(server, { cors: corsOptions });

// Connection counter: userId -> number of open sockets
const connectionCounts = new Map();

function getOnlineCount() {
  return connectionCounts.size;
}

// Socket.io authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(token, config.auth.jwtSecret);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return next(new Error('User not found'));
    }

    // Reject banned users
    if (user.status === 'banned') {
      return next(new Error('Account is banned'));
    }

    // Check tokenVersion
    if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== user.tokenVersion) {
      return next(new Error('Token has been revoked'));
    }

    socket.userId = user._id.toString();
    socket.userRole = user.role;
    socket.userName = user.name;
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.userId;

  // Increment connection count
  const currentCount = connectionCounts.get(userId) || 0;
  connectionCounts.set(userId, currentCount + 1);

  io.emit('online_count', getOnlineCount());
  app.set('onlineUsersCount', getOnlineCount());

  socket.on('disconnect', () => {
    const count = connectionCounts.get(userId) || 1;
    if (count <= 1) {
      connectionCounts.delete(userId);
    } else {
      connectionCounts.set(userId, count - 1);
    }
    io.emit('online_count', getOnlineCount());
    app.set('onlineUsersCount', getOnlineCount());
  });

  // Admin room — only admin/superadmin can join
  socket.on('join_admin', () => {
    if (socket.userRole === 'admin' || socket.userRole === 'superadmin') {
      socket.join('admin_room');
      socket.emit('live_stats', { onlineCount: getOnlineCount() });
    } else {
      socket.emit('error', { message: 'Admin access required' });
    }
  });
});

// ── Global Middleware ─────────────────────────────────────────────────
app.use(cors(corsOptions));
app.use(express.json({ limit: config.limits.bodyDefault }));
app.use(express.urlencoded({ limit: config.limits.bodyDefault, extended: true }));
app.use(trackingMiddleware);

// Make io accessible in routes
app.set('io', io);

// ── Routes ───────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);   // user-facing report submission
app.use('/api/feedback', feedbackRoutes);
app.use('/api/public', publicRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Clipo API running', onlineUsers: getOnlineCount() });
});

// ── Connect to MongoDB ───────────────────────────────────────────────
mongoose.connect(config.db.uri)
  .then(() => {
    console.log('✅ MongoDB connected');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

server.listen(config.port, () => {
  console.log(`🚀 Server running on port ${config.port}`);
});

module.exports = app;
