const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;
const userSockets = new Map(); // Map to store userId -> socketId

module.exports = {
  init: (httpServer) => {
    io = socketIO(httpServer, {
      cors: {
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST']
      }
    });

    // Middleware for authentication
    io.use((socket, next) => {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
        next();
      } catch (err) {
        next(new Error('Authentication error'));
      }
    });

    io.on('connection', async (socket) => {
      console.log('Client connected:', socket.userId);
      
      // Store socket id
      userSockets.set(socket.userId, socket.id);

      // Broadcast online status to others
      socket.broadcast.emit('user-online', socket.userId);

      // Send list of currently online users to the newly connected user
      socket.emit('online-users', Array.from(userSockets.keys()));

      socket.on('disconnect', async () => {
        console.log('Client disconnected:', socket.userId);
        userSockets.delete(socket.userId);
        
        // Broadcast offline status
        socket.broadcast.emit('user-offline', socket.userId);

        // Update last seen in DB
        try {
          await User.findByIdAndUpdate(socket.userId, { lastSeen: new Date() });
        } catch (err) {
          console.error('Error updating lastSeen:', err);
        }
      });
    });

    return io;
  },

  getIO: () => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    return io;
  },

  // Helper to emit to a specific user
  emitToUser: (userId, event, data) => {
    if (!io) return;
    
    const socketId = userSockets.get(userId.toString());
    if (socketId) {
      io.to(socketId).emit(event, data);
    }
  }
};
