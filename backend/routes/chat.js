const express = require('express');
const Chat = require('../models/Chat');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Get user chats
// @route   GET /api/chat
// @access  Private
const getChats = asyncHandler(async (req, res) => {
  const { type, page = 1, limit = 20 } = req.query;

  const query = {
    'participants.user': req.user._id,
    'participants.isActive': true,
    status: 'active'
  };

  if (type) {
    query.type = type;
  }

  const chats = await Chat.find(query)
    .populate('participants.user', 'name avatar role')
    .populate('messages.sender', 'name avatar')
    .sort({ lastActivity: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  // Calculate unread count for each chat
  const chatsWithUnread = chats.map(chat => {
    const unreadCount = chat.messages.filter(message => {
      // Message is unread if user hasn't read it and user is not the sender
      const isRead = message.readBy.some(read => 
        read.user.toString() === req.user._id.toString()
      );
      const isSender = message.sender._id.toString() === req.user._id.toString();
      return !isRead && !isSender;
    }).length;

    return {
      ...chat.toObject(),
      unreadCount,
      lastMessage: chat.messages.length > 0 ? chat.messages[chat.messages.length - 1] : null
    };
  });

  const total = await Chat.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      chats: chatsWithUnread,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    }
  });
});

// @desc    Get chat by ID
// @route   GET /api/chat/:id
// @access  Private
const getChatById = asyncHandler(async (req, res) => {
  const chat = await Chat.findById(req.params.id)
    .populate('participants.user', 'name avatar role email')
    .populate('messages.sender', 'name avatar role')
    .populate('messages.readBy.user', 'name avatar');

  if (!chat) {
    throw new AppError('Chat not found', 404);
  }

  // Check if user is a participant
  const isParticipant = chat.participants.some(p => 
    p.user._id.toString() === req.user._id.toString() && p.isActive
  );

  if (!isParticipant) {
    throw new AppError('Access denied to this chat', 403);
  }

  // Mark messages as read for current user
  await chat.markAsRead(req.user._id);

  res.status(200).json({
    success: true,
    data: chat
  });
});

// @desc    Create new chat
// @route   POST /api/chat
// @access  Private
const createChat = asyncHandler(async (req, res) => {
  const { 
    participants, 
    type = 'direct', 
    title, 
    description,
    metadata 
  } = req.body;

  // Validate participants
  if (!participants || participants.length === 0) {
    throw new AppError('At least one participant is required', 400);
  }

  // Add current user as participant if not included
  const currentUserIncluded = participants.some(p => 
    p.user.toString() === req.user._id.toString()
  );

  if (!currentUserIncluded) {
    participants.push({
      user: req.user._id,
      role: req.user.role
    });
  }

  // For direct chats, check if chat already exists
  if (type === 'direct' && participants.length === 2) {
    const existingChat = await Chat.findOne({
      type: 'direct',
      'participants.user': { $all: participants.map(p => p.user) },
      status: 'active'
    });

    if (existingChat) {
      return res.status(200).json({
        success: true,
        message: 'Chat already exists',
        data: existingChat
      });
    }
  }

  // Verify all participants exist
  const userIds = participants.map(p => p.user);
  const users = await User.find({ _id: { $in: userIds } });
  
  if (users.length !== userIds.length) {
    throw new AppError('One or more participants not found', 400);
  }

  const chat = new Chat({
    participants: participants.map(p => ({
      user: p.user,
      role: p.role || users.find(u => u._id.toString() === p.user.toString()).role
    })),
    type,
    title,
    description,
    metadata
  });

  await chat.save();

  // Populate for response
  await chat.populate('participants.user', 'name avatar role email');

  // Notify participants via socket
  chat.participants.forEach(participant => {
    if (participant.user._id.toString() !== req.user._id.toString()) {
      req.io.to(`user_${participant.user._id}`).emit('new_chat', {
        chatId: chat._id,
        title: chat.title || `Chat with ${req.user.name}`,
        type: chat.type,
        createdBy: {
          id: req.user._id,
          name: req.user.name,
          avatar: req.user.avatar
        }
      });
    }
  });

  res.status(201).json({
    success: true,
    message: 'Chat created successfully',
    data: chat
  });
});

// @desc    Send message
// @route   POST /api/chat/:id/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { content, type = 'text', replyTo } = req.body;

  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    throw new AppError('Chat not found', 404);
  }

  // Check if user is a participant
  const participant = chat.participants.find(p => 
    p.user.toString() === req.user._id.toString() && p.isActive
  );

  if (!participant) {
    throw new AppError('Access denied to this chat', 403);
  }

  // Add message
  await chat.addMessage(req.user._id, {
    content: { text: content, type },
    replyTo
  });

  // Get the newly added message with populated data
  await chat.populate('messages.sender', 'name avatar role');
  const newMessage = chat.messages[chat.messages.length - 1];

  // Emit to all participants via socket
  req.io.to(`chat_${chat._id}`).emit('new_message', {
    chatId: chat._id,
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

  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: newMessage
  });
});

// @desc    Get chat messages
// @route   GET /api/chat/:id/messages
// @access  Private
const getChatMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, before } = req.query;

  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    throw new AppError('Chat not found', 404);
  }

  // Check if user is a participant
  const isParticipant = chat.participants.some(p => 
    p.user.toString() === req.user._id.toString() && p.isActive
  );

  if (!isParticipant) {
    throw new AppError('Access denied to this chat', 403);
  }

  let messages = chat.messages;

  // Filter messages before a certain timestamp if provided
  if (before) {
    messages = messages.filter(msg => new Date(msg.timestamp) < new Date(before));
  }

  // Sort by timestamp (newest first for pagination)
  messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedMessages = messages.slice(startIndex, endIndex);

  // Reverse to show oldest first
  paginatedMessages.reverse();

  // Populate sender details
  await Chat.populate(paginatedMessages, {
    path: 'sender',
    select: 'name avatar role'
  });

  res.status(200).json({
    success: true,
    data: {
      messages: paginatedMessages,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(messages.length / limit),
        total: messages.length,
        hasNext: endIndex < messages.length,
        hasPrev: page > 1
      }
    }
  });
});

// @desc    Add participant to chat
// @route   POST /api/chat/:id/participants
// @access  Private
const addParticipant = asyncHandler(async (req, res) => {
  const { userId, role } = req.body;

  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    throw new AppError('Chat not found', 404);
  }

  // Check if current user is a participant and has permission to add others
  const currentParticipant = chat.participants.find(p => 
    p.user.toString() === req.user._id.toString() && p.isActive
  );

  if (!currentParticipant) {
    throw new AppError('Access denied to this chat', 403);
  }

  // For direct chats, don't allow adding more participants
  if (chat.type === 'direct') {
    throw new AppError('Cannot add participants to direct chat', 400);
  }

  // Check if user is already a participant
  const existingParticipant = chat.participants.find(p => 
    p.user.toString() === userId
  );

  if (existingParticipant && existingParticipant.isActive) {
    throw new AppError('User is already a participant', 400);
  }

  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Add participant
  await chat.addParticipant(userId, role || user.role);

  // Notify new participant
  req.io.to(`user_${userId}`).emit('added_to_chat', {
    chatId: chat._id,
    title: chat.title,
    type: chat.type,
    addedBy: {
      id: req.user._id,
      name: req.user.name
    }
  });

  res.status(200).json({
    success: true,
    message: 'Participant added successfully'
  });
});

// @desc    Leave chat
// @route   DELETE /api/chat/:id/leave
// @access  Private
const leaveChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    throw new AppError('Chat not found', 404);
  }

  // Check if user is a participant
  const participant = chat.participants.find(p => 
    p.user.toString() === req.user._id.toString() && p.isActive
  );

  if (!participant) {
    throw new AppError('You are not a participant in this chat', 400);
  }

  // Remove participant
  await chat.removeParticipant(req.user._id);

  // Notify other participants
  req.io.to(`chat_${chat._id}`).emit('participant_left', {
    chatId: chat._id,
    user: {
      id: req.user._id,
      name: req.user.name
    }
  });

  res.status(200).json({
    success: true,
    message: 'Left chat successfully'
  });
});

// @desc    Search chats
// @route   GET /api/chat/search
// @access  Private
const searchChats = asyncHandler(async (req, res) => {
  const { q, type, limit = 10 } = req.query;

  if (!q) {
    throw new AppError('Search query is required', 400);
  }

  const query = {
    'participants.user': req.user._id,
    'participants.isActive': true,
    status: 'active',
    $or: [
      { title: new RegExp(q, 'i') },
      { description: new RegExp(q, 'i') },
      { 'messages.content.text': new RegExp(q, 'i') }
    ]
  };

  if (type) {
    query.type = type;
  }

  const chats = await Chat.find(query)
    .populate('participants.user', 'name avatar role')
    .sort({ lastActivity: -1 })
    .limit(parseInt(limit));

  res.status(200).json({
    success: true,
    data: {
      chats,
      query: q,
      total: chats.length
    }
  });
});

// Routes
router.get('/', getChats);
router.get('/search', searchChats);
router.post('/', createChat);
router.get('/:id', getChatById);
router.get('/:id/messages', getChatMessages);
router.post('/:id/messages', sendMessage);
router.post('/:id/participants', addParticipant);
router.delete('/:id/leave', leaveChat);

module.exports = router;