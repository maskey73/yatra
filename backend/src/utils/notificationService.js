const Notification = require('../models/Notification');

let appInstance = null;

const setApp = (app) => {
  appInstance = app;
};

const createAndEmit = async (userId, type, title, message, data = {}) => {
  try {
    // Create notification in DB
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      data
    });

    // Emit via Socket.io if user is online
    if (appInstance) {
      const io = appInstance.get('io');
      const userSocketMap = appInstance.get('userSocketMap');

      if (io && userSocketMap) {
        const socketId = userSocketMap.get(userId.toString());
        if (socketId) {
          io.to(socketId).emit('notification', notification);
        }
      }
    }

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};

module.exports = { createAndEmit, setApp };
