const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['student', 'company', 'admin', 'coordinator'],
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    lastSeen: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  type: {
    type: String,
    enum: ['direct', 'group', 'support', 'interview', 'placement-drive'],
    required: true
  },
  title: {
    type: String,
    trim: true,
    maxlength: [200, 'Chat title cannot exceed 200 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Chat description cannot exceed 500 characters']
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      text: String,
      type: {
        type: String,
        enum: ['text', 'image', 'file', 'link', 'system'],
        default: 'text'
      },
      attachments: [{
        name: String,
        url: String,
        type: String,
        size: Number
      }]
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    edited: {
      isEdited: {
        type: Boolean,
        default: false
      },
      editedAt: Date,
      originalContent: String
    },
    readBy: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      readAt: {
        type: Date,
        default: Date.now
      }
    }],
    reactions: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      emoji: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message'
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: Date
  }],
  metadata: {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company'
    },
    driveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Drive'
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    },
    tags: [String],
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    }
  },
  settings: {
    isPrivate: {
      type: Boolean,
      default: false
    },
    allowFileSharing: {
      type: Boolean,
      default: true
    },
    maxParticipants: {
      type: Number,
      default: 100
    },
    autoDeleteAfter: {
      type: Number, // in days
      default: null
    },
    moderators: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    mutedUsers: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      mutedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      mutedAt: {
        type: Date,
        default: Date.now
      },
      reason: String
    }]
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'closed', 'suspended'],
    default: 'active'
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for unread message count per user
chatSchema.virtual('unreadCount').get(function() {
  // This would be calculated based on the requesting user
  // Implementation would be in the controller
  return 0;
});

// Virtual for last message
chatSchema.virtual('lastMessage').get(function() {
  if (this.messages.length === 0) return null;
  return this.messages[this.messages.length - 1];
});

// Indexes for performance
chatSchema.index({ participants: 1 });
chatSchema.index({ type: 1 });
chatSchema.index({ status: 1 });
chatSchema.index({ lastActivity: -1 });
chatSchema.index({ 'messages.sender': 1 });
chatSchema.index({ 'messages.timestamp': -1 });

// Pre-save middleware to update lastActivity
chatSchema.pre('save', function(next) {
  if (this.isModified('messages')) {
    this.lastActivity = new Date();
  }
  next();
});

// Method to add message
chatSchema.methods.addMessage = function(senderId, messageData) {
  const message = {
    sender: senderId,
    content: messageData.content,
    timestamp: new Date(),
    ...messageData
  };
  
  this.messages.push(message);
  this.lastActivity = new Date();
  
  return this.save();
};

// Method to mark messages as read
chatSchema.methods.markAsRead = function(userId, messageIds = []) {
  let updated = false;
  
  this.messages.forEach(message => {
    if (messageIds.length === 0 || messageIds.includes(message._id.toString())) {
      const existingRead = message.readBy.find(r => r.user.toString() === userId.toString());
      if (!existingRead && message.sender.toString() !== userId.toString()) {
        message.readBy.push({
          user: userId,
          readAt: new Date()
        });
        updated = true;
      }
    }
  });
  
  return updated ? this.save() : Promise.resolve(this);
};

// Method to add participant
chatSchema.methods.addParticipant = function(userId, role) {
  const existingParticipant = this.participants.find(p => 
    p.user.toString() === userId.toString()
  );
  
  if (existingParticipant) {
    existingParticipant.isActive = true;
    existingParticipant.joinedAt = new Date();
  } else {
    this.participants.push({
      user: userId,
      role: role,
      joinedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to remove participant
chatSchema.methods.removeParticipant = function(userId) {
  const participant = this.participants.find(p => 
    p.user.toString() === userId.toString()
  );
  
  if (participant) {
    participant.isActive = false;
  }
  
  return this.save();
};

module.exports = mongoose.model('Chat', chatSchema);