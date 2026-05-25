require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');
const { Server } = require('socket.io');
const { verifyToken } = require('./utils/jwt');
const { validateEnv } = require('./config/envValidation');
const { registerLocationHandlers } = require('./sockets/locationHandler');
const cron = require('node-cron');
const Booking = require('./models/Booking');
const { createAndEmit } = require('./utils/notificationService');

// Validate environment variables before starting
validateEnv();

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// ─── Scheduled Jobs ──────────────────────────────────────────────────────────

// M-4: Expire stale pending/negotiating bookings every 15 minutes.
// Without this, phantom bookings only expire when a party hits getMyBookings/getMyRequests.
cron.schedule('*/15 * * * *', async () => {
  try {
    await Booking.expireStaleBookings();
  } catch (err) {
    console.error('Cron (expireStaleBookings) error:', err.message);
  }
});

// L-2: Fire pre-trip reminders for confirmed bookings starting within the next 24 hours.
// Runs every hour. Uses reminderSent flag to prevent duplicate notifications.
cron.schedule('0 * * * *', async () => {
  try {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const upcomingBookings = await Booking.find({
      status: 'confirmed',
      startDate: { $gte: now, $lte: in24h },
      reminderSent: { $ne: true }
    }).select('_id tourist guide startDate');

    for (const booking of upcomingBookings) {
      const startStr = new Date(booking.startDate).toLocaleDateString();
      await Promise.allSettled([
        createAndEmit(
          booking.tourist.toString(),
          'trip_reminder',
          'Trip Reminder',
          `Your trip starts tomorrow (${startStr}). Have a great journey!`,
          { bookingId: booking._id }
        ),
        createAndEmit(
          booking.guide.toString(),
          'trip_reminder',
          'Trip Reminder',
          `You have a trip starting tomorrow (${startStr}). Be prepared!`,
          { bookingId: booking._id }
        )
      ]);
      await Booking.updateOne({ _id: booking._id }, { $set: { reminderSent: true } });
    }

    if (upcomingBookings.length > 0) {
      console.log(`⏰ Sent pre-trip reminders for ${upcomingBookings.length} booking(s)`);
    }
  } catch (err) {
    console.error('Cron (tripReminders) error:', err.message);
  }
});

// ─────────────────────────────────────────────────────────────────────────────

// Create HTTP server
const server = http.createServer(app);

// Parse allowed origins the same way the HTTP CORS config does
const allowedSocketOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedSocketOrigins.includes(origin)) return callback(null, true);
      // In dev mode allow any localhost origin
      if (
        process.env.NODE_ENV === 'development' &&
        (origin.includes('localhost') || origin.includes('127.0.0.1'))
      ) {
        return callback(null, true);
      }
      callback(new Error(`Socket CORS: origin '${origin}' not allowed`));
    },
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Map of userId -> socketId for targeted notifications
const userSocketMap = new Map();
// Track online guides for real-time status
const onlineGuides = new Set();

// Socket.io auth middleware (verifyToken is async - must await)
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = await verifyToken(token);
    if (!decoded) {
      return next(new Error('Invalid token'));
    }

    socket.userId = decoded.id;
    socket.userRole = decoded.role;
    next();
  } catch (_err) {
    next(new Error('Authentication failed'));
  }
});

io.on('connection', (socket) => {
  userSocketMap.set(socket.userId, socket.id);
  socket.join(`user:${socket.userId}`);

  if (socket.userRole === 'admin') {
    socket.join('admins');
  }

  if (socket.userRole === 'guide') {
    socket.join(`guide:${socket.userId}`);
  }

  // Guide goes online/offline
  socket.on('guide:toggle-online', (payload) => {
    if (socket.userRole !== 'guide') return;

    const isOnline = typeof payload === 'boolean'
      ? payload
      : Boolean(payload?.online ?? payload?.isOnline);

    if (isOnline) {
      onlineGuides.add(socket.userId);
    } else {
      onlineGuides.delete(socket.userId);
    }
    // Broadcast to all connected clients
    io.emit('guide:online-status', {
      guideId: socket.userId,
      isOnline
    });
  });

  // Get list of currently online guides
  socket.on('guides:get-online', () => {
    socket.emit('guides:online-list', Array.from(onlineGuides));
  });

  // Booking negotiation events — validate all payloads before relaying
  const mongoose = require('mongoose');

  socket.on('booking:counter-offer', async (data) => {
    if (!data || typeof data !== 'object') return;
    const { bookingId, price, message, targetUserId } = data;

    // Validate bookingId is a valid Mongo ObjectId
    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) return;
    // Validate price is a finite positive number — rejects NaN, Infinity, strings
    const safePrice = Number(price);
    if (!Number.isFinite(safePrice) || safePrice <= 0) return;
    // Validate targetUserId exists and is not the caller (prevents self-routing)
    if (!targetUserId || targetUserId === socket.userId) return;

    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('booking:counter-offer', {
        bookingId,
        price: safePrice,
        message: typeof message === 'string' ? message.slice(0, 500) : '',
        from: socket.userId
      });
    }
  });

  socket.on('booking:accept-price', async (data) => {
    if (!data || typeof data !== 'object') return;
    const { bookingId, targetUserId, agreedPrice } = data;

    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) return;
    const safeAgreed = Number(agreedPrice);
    if (!Number.isFinite(safeAgreed) || safeAgreed <= 0) return;
    if (!targetUserId || targetUserId === socket.userId) return;

    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('booking:price-accepted', {
        bookingId,
        agreedPrice: safeAgreed,
        from: socket.userId
      });
    }
  });

  socket.on('booking:decline', async (data) => {
    if (!data || typeof data !== 'object') return;
    const { bookingId, targetUserId } = data;

    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) return;
    if (!targetUserId || targetUserId === socket.userId) return;

    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('booking:declined', {
        bookingId,
        from: socket.userId
      });
    }
  });

  registerLocationHandlers({ io, socket });

  socket.on('disconnect', () => {
    if (userSocketMap.get(socket.userId) === socket.id) {
      userSocketMap.delete(socket.userId);
    }

    // Auto-offline guide on disconnect
    if (onlineGuides.has(socket.userId)) {
      onlineGuides.delete(socket.userId);
      io.emit('guide:online-status', {
        guideId: socket.userId,
        isOnline: false
      });
    }
  });
});

// Make io, userSocketMap, and onlineGuides accessible to other modules
app.set('io', io);
app.set('userSocketMap', userSocketMap);
app.set('onlineGuides', onlineGuides);

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});
