const express = require('express');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { sendEmail, sendBulkEmails } = require('../utils/email');

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 20, 
    type, 
    isRead, 
    priority 
  } = req.query;

  const query = {
    $or: [
      { 'recipients.type': 'all' },
      { 'recipients.type': 'role-based', 'recipients.roles': req.user.role },
      { 'recipients.type': 'specific-users', 'recipients.users': req.user._id }
    ],
    'delivery.status': 'sent'
  };

  if (type) query.type = type;
  if (priority) query.priority = priority;

  // For read status, we need to check the tracking data
  let notifications = await Notification.find(query)
    .populate('sender', 'name avatar role')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  // Filter by read status if specified
  if (isRead !== undefined) {
    notifications = notifications.filter(notification => {
      const delivery = notification.tracking.deliveryDetails.find(
        d => d.user.toString() === req.user._id.toString()
      );
      const hasOpened = delivery && delivery.status === 'opened';
      return isRead === 'true' ? hasOpened : !hasOpened;
    });
  }

  // Add read status to each notification
  notifications = notifications.map(notification => {
    const delivery = notification.tracking.deliveryDetails.find(
      d => d.user.toString() === req.user._id.toString()
    );
    return {
      ...notification.toObject(),
      isRead: delivery ? delivery.status === 'opened' : false,
      readAt: delivery ? delivery.openedAt : null
    };
  });

  const total = await Notification.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      notifications,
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

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  
  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  await notification.markAsOpened(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Notification marked as read'
  });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    $or: [
      { 'recipients.type': 'all' },
      { 'recipients.type': 'role-based', 'recipients.roles': req.user.role },
      { 'recipients.type': 'specific-users', 'recipients.users': req.user._id }
    ],
    'delivery.status': 'sent'
  });

  const updatePromises = notifications.map(notification => 
    notification.markAsOpened(req.user._id)
  );

  await Promise.all(updatePromises);

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read'
  });
});

// @desc    Get notification statistics
// @route   GET /api/notifications/stats
// @access  Private
const getNotificationStats = asyncHandler(async (req, res) => {
  const query = {
    $or: [
      { 'recipients.type': 'all' },
      { 'recipients.type': 'role-based', 'recipients.roles': req.user.role },
      { 'recipients.type': 'specific-users', 'recipients.users': req.user._id }
    ],
    'delivery.status': 'sent'
  };

  const notifications = await Notification.find(query);

  let unreadCount = 0;
  let totalCount = notifications.length;
  const byType = {};
  const byPriority = {};

  notifications.forEach(notification => {
    // Check if read
    const delivery = notification.tracking.deliveryDetails.find(
      d => d.user.toString() === req.user._id.toString()
    );
    if (!delivery || delivery.status !== 'opened') {
      unreadCount++;
    }

    // Count by type
    byType[notification.type] = (byType[notification.type] || 0) + 1;

    // Count by priority
    byPriority[notification.priority] = (byPriority[notification.priority] || 0) + 1;
  });

  res.status(200).json({
    success: true,
    data: {
      total: totalCount,
      unread: unreadCount,
      read: totalCount - unreadCount,
      byType,
      byPriority
    }
  });
});

// @desc    Create notification (Admin only)
// @route   POST /api/notifications
// @access  Private (Admin)
const createNotification = [
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const {
      title,
      message,
      type = 'general',
      priority = 'medium',
      recipients,
      channels = ['in-app'],
      scheduledAt,
      content
    } = req.body;

    const notification = new Notification({
      title,
      message,
      type,
      priority,
      sender: req.user._id,
      recipients,
      delivery: {
        channels,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
        status: 'scheduled'
      },
      content
    });

    await notification.save();

    // If immediate delivery
    if (!scheduledAt || new Date(scheduledAt) <= new Date()) {
      await processNotification(notification, req.io);
    }

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: notification
    });
  })
];

// @desc    Send job alert notifications
// @route   POST /api/notifications/job-alert
// @access  Private (Company/Admin)
const sendJobAlert = [
  authorize('company', 'admin'),
  asyncHandler(async (req, res) => {
    const { jobId, customMessage } = req.body;

    const job = await Job.findById(jobId).populate('company');
    if (!job) {
      throw new AppError('Job not found', 404);
    }

    // Find eligible students
    const eligibleStudents = await Student.find({
      'academicInfo.branch': { $in: job.eligibilityCriteria.branches },
      'academicInfo.batch': { $in: job.eligibilityCriteria.batches },
      'academicInfo.cgpa': { $gte: job.eligibilityCriteria.minimumCGPA },
      'academicInfo.backlogs.current': { $lte: job.eligibilityCriteria.maximumBacklogs.current },
      'placementInfo.placementStatus': 'seeking',
      'settings.jobAlerts': true
    }).populate('user', 'email name');

    // Filter out students who already applied
    const appliedStudentIds = job.applications.map(app => app.student.toString());
    const targetStudents = eligibleStudents.filter(
      student => !appliedStudentIds.includes(student._id.toString())
    );

    if (targetStudents.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No eligible students found for job alert',
        data: { sentCount: 0 }
      });
    }

    // Create notification
    const notification = new Notification({
      title: `New Job Alert: ${job.title}`,
      message: customMessage || `A new job matching your profile has been posted by ${job.company.companyInfo.name}`,
      type: 'job-alert',
      priority: 'high',
      sender: req.user._id,
      recipients: {
        type: 'specific-users',
        users: targetStudents.map(student => student.user._id)
      },
      delivery: {
        channels: ['in-app', 'email'],
        status: 'scheduled'
      },
      metadata: {
        jobId: job._id
      }
    });

    await notification.save();

    // Send notifications
    let sentCount = 0;
    const emailPromises = [];

    for (const student of targetStudents) {
      // Send real-time notification
      req.io.to(`user_${student.user._id}`).emit('job_alert', {
        jobId: job._id,
        jobTitle: job.title,
        companyName: job.company.companyInfo.name,
        package: `₹${job.compensation.ctc.min / 100000} - ${job.compensation.ctc.max / 100000} LPA`,
        deadline: job.applicationDetails.applicationDeadline,
        message: notification.message
      });

      // Prepare email
      if (student.user.email && student.settings.emailNotifications) {
        emailPromises.push(
          sendEmail({
            to: student.user.email,
            template: 'job-alert',
            data: {
              name: student.user.name,
              jobTitle: job.title,
              companyName: job.company.companyInfo.name,
              location: `${job.location.city}, ${job.location.state}`,
              package: `₹${job.compensation.ctc.min / 100000} - ${job.compensation.ctc.max / 100000} LPA`,
              deadline: job.applicationDetails.applicationDeadline.toDateString(),
              jobUrl: `${process.env.FRONTEND_URL}/jobs/${job._id}`
            }
          })
        );
      }

      sentCount++;
    }

    // Send emails
    try {
      await Promise.allSettled(emailPromises);
    } catch (error) {
      console.error('Some job alert emails failed:', error);
    }

    // Update notification status
    notification.delivery.status = 'sent';
    notification.delivery.sentAt = new Date();
    notification.tracking.totalRecipients = sentCount;
    notification.tracking.delivered = sentCount;
    await notification.save();

    res.status(200).json({
      success: true,
      message: 'Job alert sent successfully',
      data: {
        sentCount,
        totalEligible: eligibleStudents.length,
        notificationId: notification._id
      }
    });
  })
];

// Helper function to process notification delivery
const processNotification = async (notification, io) => {
  let recipients = [];

  // Determine recipients based on type
  switch (notification.recipients.type) {
    case 'all':
      recipients = await User.find({ isActive: true });
      break;
    case 'role-based':
      recipients = await User.find({ 
        role: { $in: notification.recipients.roles },
        isActive: true 
      });
      break;
    case 'specific-users':
      recipients = await User.find({ 
        _id: { $in: notification.recipients.users },
        isActive: true 
      });
      break;
    case 'batch-based':
      const students = await Student.find({
        'academicInfo.batch': { $in: notification.recipients.batches }
      }).populate('user');
      recipients = students.map(s => s.user).filter(u => u.isActive);
      break;
    case 'branch-based':
      const branchStudents = await Student.find({
        'academicInfo.branch': { $in: notification.recipients.branches }
      }).populate('user');
      recipients = branchStudents.map(s => s.user).filter(u => u.isActive);
      break;
  }

  // Send real-time notifications
  recipients.forEach(user => {
    if (notification.delivery.channels.includes('in-app')) {
      io.to(`user_${user._id}`).emit('notification', {
        id: notification._id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        priority: notification.priority,
        timestamp: new Date()
      });
    }
  });

  // Update tracking
  notification.tracking.totalRecipients = recipients.length;
  notification.tracking.delivered = recipients.length;
  notification.delivery.status = 'sent';
  notification.delivery.sentAt = new Date();

  // Add delivery details
  notification.tracking.deliveryDetails = recipients.map(user => ({
    user: user._id,
    channel: 'in-app',
    status: 'delivered',
    deliveredAt: new Date()
  }));

  await notification.save();
};

// Routes
router.get('/', getNotifications);
router.get('/stats', getNotificationStats);
router.put('/:id/read', markAsRead);
router.put('/mark-all-read', markAllAsRead);
router.post('/', createNotification);
router.post('/job-alert', sendJobAlert);

module.exports = router;