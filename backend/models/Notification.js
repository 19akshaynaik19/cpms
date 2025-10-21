const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  type: {
    type: String,
    enum: [
      'job-alert',
      'application-update',
      'interview-scheduled',
      'placement-drive',
      'deadline-reminder',
      'system-update',
      'announcement',
      'welcome',
      'verification',
      'offer-received',
      'general'
    ],
    required: [true, 'Notification type is required']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipients: {
    type: {
      type: String,
      enum: ['all', 'role-based', 'specific-users', 'batch-based', 'branch-based', 'company-based'],
      required: true
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    roles: [{
      type: String,
      enum: ['student', 'company', 'admin', 'coordinator']
    }],
    batches: [Number],
    branches: [String],
    companies: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company'
    }],
    criteria: {
      cgpaMin: Number,
      cgpaMax: Number,
      placementStatus: [String],
      hasBacklogs: Boolean
    }
  },
  delivery: {
    channels: [{
      type: String,
      enum: ['in-app', 'email', 'sms', 'push'],
      required: true
    }],
    scheduledAt: {
      type: Date,
      default: Date.now
    },
    sentAt: Date,
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'sending', 'sent', 'failed', 'cancelled'],
      default: 'draft'
    }
  },
  content: {
    emailSubject: String,
    emailBody: String,
    smsText: String,
    pushTitle: String,
    pushBody: String,
    actionUrl: String,
    actionText: String,
    attachments: [{
      name: String,
      url: String,
      type: String
    }]
  },
  tracking: {
    totalRecipients: {
      type: Number,
      default: 0
    },
    delivered: {
      type: Number,
      default: 0
    },
    opened: {
      type: Number,
      default: 0
    },
    clicked: {
      type: Number,
      default: 0
    },
    failed: {
      type: Number,
      default: 0
    },
    deliveryDetails: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      channel: String,
      status: {
        type: String,
        enum: ['pending', 'delivered', 'failed', 'opened', 'clicked']
      },
      deliveredAt: Date,
      openedAt: Date,
      clickedAt: Date,
      error: String
    }]
  },
  metadata: {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    },
    driveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Drive'
    },
    source: String,
    tags: [String],
    customData: mongoose.Schema.Types.Mixed
  },
  settings: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    recurringPattern: {
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly']
      },
      interval: Number,
      endDate: Date,
      daysOfWeek: [Number], // 0-6 for Sunday-Saturday
      dayOfMonth: Number
    },
    allowUnsubscribe: {
      type: Boolean,
      default: true
    },
    expiresAt: Date,
    isUrgent: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for delivery rate
notificationSchema.virtual('deliveryRate').get(function() {
  return this.tracking.totalRecipients > 0 ? 
    ((this.tracking.delivered / this.tracking.totalRecipients) * 100).toFixed(2) : 0;
});

// Virtual for open rate
notificationSchema.virtual('openRate').get(function() {
  return this.tracking.delivered > 0 ? 
    ((this.tracking.opened / this.tracking.delivered) * 100).toFixed(2) : 0;
});

// Virtual for click rate
notificationSchema.virtual('clickRate').get(function() {
  return this.tracking.opened > 0 ? 
    ((this.tracking.clicked / this.tracking.opened) * 100).toFixed(2) : 0;
});

// Indexes for performance
notificationSchema.index({ sender: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ 'delivery.status': 1 });
notificationSchema.index({ 'delivery.scheduledAt': 1 });
notificationSchema.index({ 'recipients.users': 1 });
notificationSchema.index({ createdAt: -1 });

// Method to mark as opened
notificationSchema.methods.markAsOpened = function(userId) {
  const delivery = this.tracking.deliveryDetails.find(d => 
    d.user.toString() === userId.toString()
  );
  
  if (delivery && !delivery.openedAt) {
    delivery.status = 'opened';
    delivery.openedAt = new Date();
    this.tracking.opened += 1;
    return this.save();
  }
};

// Method to mark as clicked
notificationSchema.methods.markAsClicked = function(userId) {
  const delivery = this.tracking.deliveryDetails.find(d => 
    d.user.toString() === userId.toString()
  );
  
  if (delivery && !delivery.clickedAt) {
    delivery.status = 'clicked';
    delivery.clickedAt = new Date();
    this.tracking.clicked += 1;
    return this.save();
  }
};

module.exports = mongoose.model('Notification', notificationSchema);