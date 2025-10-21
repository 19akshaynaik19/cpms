const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Chat = require('../models/Chat');

// Store active connections
const activeConnections = new Map();

// Socket authentication middleware
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user || !user.isActive) {
      return next(new Error('Authentication error: Invalid user'));
    }

    socket.userId = user._id.toString();
    socket.userRole = user.role;
    socket.userName = user.name;
    
    next();
  } catch (error) {
    next(new Error('Authentication error: Invalid token'));
  }
};

// Handle socket connection
const handleSocketConnection = (socket, io) => {
  console.log(`User connected: ${socket.userId} (${socket.userName})`);
  
  // Store connection
  activeConnections.set(socket.userId, {
    socketId: socket.id,
    userId: socket.userId,
    role: socket.userRole,
    name: socket.userName,
    connectedAt: new Date()
  });

  // Join user to their personal room
  socket.join(`user_${socket.userId}`);
  
  // Join role-based rooms
  socket.join(`role_${socket.userRole}`);

  // Emit online status to relevant users
  socket.broadcast.emit('user_online', {
    userId: socket.userId,
    name: socket.userName,
    role: socket.userRole
  });

  // Handle joining chat rooms
  socket.on('join_chat', async (data) => {
    try {
      const { chatId } = data;
      
      // Verify user has access to this chat
      const chat = await Chat.findById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat not found' });
        return;
      }

      const isParticipant = chat.participants.some(p => 
        p.user.toString() === socket.userId && p.isActive
      );

      if (!isParticipant) {
        socket.emit('error', { message: 'Access denied to this chat' });
        return;
      }

      socket.join(`chat_${chatId}`);
      socket.emit('joined_chat', { chatId });
      
      // Update user's last seen in chat
      await chat.updateOne({
        $set: {
          'participants.$[elem].lastSeen': new Date()
        }
      }, {
        arrayFilters: [{ 'elem.user': socket.userId }]
      });

    } catch (error) {
      console.error('Join chat error:', error);
      socket.emit('error', { message: 'Failed to join chat' });
    }
  });

  // Handle leaving chat rooms
  socket.on('leave_chat', (data) => {
    const { chatId } = data;
    socket.leave(`chat_${chatId}`);
    socket.emit('left_chat', { chatId });
  });

  // Handle sending messages
  socket.on('send_message', async (data) => {
    try {
      const { chatId, content, type = 'text', replyTo } = data;
      
      // Find chat and verify access
      const chat = await Chat.findById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat not found' });
        return;
      }

      const isParticipant = chat.participants.some(p => 
        p.user.toString() === socket.userId && p.isActive
      );

      if (!isParticipant) {
        socket.emit('error', { message: 'Access denied to this chat' });
        return;
      }

      // Add message to chat
      const message = await chat.addMessage(socket.userId, {
        content: { text: content, type },
        ...(replyTo && { replyTo })
      });

      // Populate sender info for broadcast
      await chat.populate('messages.sender', 'name avatar role');
      const newMessage = chat.messages[chat.messages.length - 1];

      // Broadcast message to all participants in the chat room
      io.to(`chat_${chatId}`).emit('new_message', {
        chatId,
        message: {
          _id: newMessage._id,
          sender: {
            _id: newMessage.sender._id,
            name: newMessage.sender.name,
            avatar: newMessage.sender.avatar,
            role: newMessage.sender.role
          },
          content: newMessage.content,
          timestamp: newMessage.timestamp,
          replyTo: newMessage.replyTo
        }
      });

      // Send push notifications to offline users
      const offlineParticipants = chat.participants.filter(p => 
        p.isActive && 
        p.user.toString() !== socket.userId && 
        !activeConnections.has(p.user.toString())
      );

      if (offlineParticipants.length > 0) {
        // Here you would integrate with push notification service
        console.log(`Sending push notifications to ${offlineParticipants.length} offline users`);
      }

    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicators
  socket.on('typing_start', (data) => {
    const { chatId } = data;
    socket.to(`chat_${chatId}`).emit('user_typing', {
      userId: socket.userId,
      name: socket.userName,
      chatId
    });
  });

  socket.on('typing_stop', (data) => {
    const { chatId } = data;
    socket.to(`chat_${chatId}`).emit('user_stopped_typing', {
      userId: socket.userId,
      chatId
    });
  });

  // Handle message read receipts
  socket.on('mark_messages_read', async (data) => {
    try {
      const { chatId, messageIds } = data;
      
      const chat = await Chat.findById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat not found' });
        return;
      }

      await chat.markAsRead(socket.userId, messageIds);
      
      // Notify other participants about read receipts
      socket.to(`chat_${chatId}`).emit('messages_read', {
        userId: socket.userId,
        chatId,
        messageIds
      });

    } catch (error) {
      console.error('Mark messages read error:', error);
      socket.emit('error', { message: 'Failed to mark messages as read' });
    }
  });

  // Handle real-time notifications
  socket.on('subscribe_notifications', () => {
    socket.join(`notifications_${socket.userId}`);
    socket.emit('subscribed_notifications');
  });

  socket.on('unsubscribe_notifications', () => {
    socket.leave(`notifications_${socket.userId}`);
    socket.emit('unsubscribed_notifications');
  });

  // Handle job application updates
  socket.on('subscribe_job_updates', (data) => {
    const { jobIds } = data;
    if (Array.isArray(jobIds)) {
      jobIds.forEach(jobId => {
        socket.join(`job_${jobId}`);
      });
    }
    socket.emit('subscribed_job_updates', { jobIds });
  });

  // Handle placement drive updates
  socket.on('subscribe_drive_updates', () => {
    socket.join(`drives_${socket.userRole}`);
    if (socket.userRole === 'student') {
      // Students can subscribe to drives for their batch/branch
      // This would be implemented based on student profile
    }
    socket.emit('subscribed_drive_updates');
  });

  // Handle admin broadcasts
  if (socket.userRole === 'admin') {
    socket.on('admin_broadcast', (data) => {
      const { message, targetRole, targetUsers } = data;
      
      if (targetRole) {
        io.to(`role_${targetRole}`).emit('admin_announcement', {
          message,
          timestamp: new Date(),
          from: socket.userName
        });
      } else if (targetUsers && Array.isArray(targetUsers)) {
        targetUsers.forEach(userId => {
          io.to(`user_${userId}`).emit('admin_announcement', {
            message,
            timestamp: new Date(),
            from: socket.userName
          });
        });
      } else {
        io.emit('admin_announcement', {
          message,
          timestamp: new Date(),
          from: socket.userName
        });
      }
    });
  }

  // Handle disconnect
  socket.on('disconnect', (reason) => {
    console.log(`User disconnected: ${socket.userId} (${socket.userName}) - Reason: ${reason}`);
    
    // Remove from active connections
    activeConnections.delete(socket.userId);
    
    // Emit offline status
    socket.broadcast.emit('user_offline', {
      userId: socket.userId,
      name: socket.userName,
      role: socket.userRole,
      lastSeen: new Date()
    });
  });

  // Handle connection errors
  socket.on('error', (error) => {
    console.error(`Socket error for user ${socket.userId}:`, error);
  });
};

// Utility functions for sending notifications
const sendNotificationToUser = (io, userId, notification) => {
  io.to(`user_${userId}`).emit('notification', notification);
};

const sendNotificationToRole = (io, role, notification) => {
  io.to(`role_${role}`).emit('notification', notification);
};

const sendJobUpdate = (io, jobId, update) => {
  io.to(`job_${jobId}`).emit('job_update', update);
};

const sendDriveUpdate = (io, targetRole, update) => {
  io.to(`drives_${targetRole}`).emit('drive_update', update);
};

const getActiveUsers = () => {
  return Array.from(activeConnections.values());
};

const isUserOnline = (userId) => {
  return activeConnections.has(userId);
};

module.exports = {
  handleSocketConnection,
  authenticateSocket,
  sendNotificationToUser,
  sendNotificationToRole,
  sendJobUpdate,
  sendDriveUpdate,
  getActiveUsers,
  isUserOnline
};