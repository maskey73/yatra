require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');
const { Server } = require('socket.io');
const { verifyToken } = require('./utils/jwt');
const { validateEnv } = require('./config/envValidation');

// Validate environment variables before starting
validateEnv();

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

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

  // Guide goes online/offline
  socket.on('guide:toggle-online', (isOnline) => {
    if (socket.userRole !== 'guide') return;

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

  // Booking negotiation events
  socket.on('booking:counter-offer', async (data) => {
    const { bookingId, price, message, targetUserId } = data;
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('booking:counter-offer', {
        bookingId,
        price,
        message,
        from: socket.userId
      });
    }
  });

  socket.on('booking:accept-price', async (data) => {
    const { bookingId, targetUserId, agreedPrice } = data;
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('booking:price-accepted', {
        bookingId,
        agreedPrice,
        from: socket.userId
      });
    }
  });

  socket.on('booking:decline', async (data) => {
    const { bookingId, targetUserId } = data;
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('booking:declined', {
        bookingId,
        from: socket.userId
      });
    }
  });

  socket.on('disconnect', () => {
    userSocketMap.delete(socket.userId);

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
