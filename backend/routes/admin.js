const express = require('express');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { sendEmail, sendBulkEmails } = require('../utils/email');

const router = express.Router();

// All routes are protected and for admins only
router.use(protect);
router.use(authorize('admin'));

// @desc    Get admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboard = asyncHandler(async (req, res) => {
  // Get user statistics
  const totalUsers = await User.countDocuments();
  const totalStudents = await Student.countDocuments();
  const totalCompanies = await Company.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const verifiedUsers = await User.countDocuments({ isVerified: true });

  // Get company verification statistics
  const verifiedCompanies = await Company.countDocuments({ 'verificationInfo.isVerified': true });
  const pendingVerifications = await Company.countDocuments({ 'verificationInfo.isVerified': false });

  // Get job statistics
  const totalJobs = await Job.countDocuments();
  const activeJobs = await Job.countDocuments({ status: 'active' });
  const draftJobs = await Job.countDocuments({ status: 'draft' });

  // Get placement statistics
  const placedStudents = await Student.countDocuments({ 'placementInfo.placementStatus': 'placed' });
  const seekingStudents = await Student.countDocuments({ 'placementInfo.placementStatus': 'seeking' });

  // Get recent activities
  const recentUsers = await User.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .select('name email role createdAt isVerified');

  const recentJobs = await Job.find()
    .populate('company', 'companyInfo.name')
    .sort({ createdAt: -1 })
    .limit(5)
    .select('title company status createdAt');

  // Get applications statistics
  const jobs = await Job.find().select('applications');
  let totalApplications = 0;
  let applicationsByStatus = {
    applied: 0,
    shortlisted: 0,
    interviewed: 0,
    selected: 0,
    rejected: 0
  };

  jobs.forEach(job => {
    totalApplications += job.applications.length;
    job.applications.forEach(app => {
      if (applicationsByStatus.hasOwnProperty(app.status)) {
        applicationsByStatus[app.status]++;
      }
    });
  });

  res.status(200).json({
    success: true,
    data: {
      statistics: {
        users: {
          total: totalUsers,
          students: totalStudents,
          companies: totalCompanies,
          active: activeUsers,
          verified: verifiedUsers
        },
        companies: {
          total: totalCompanies,
          verified: verifiedCompanies,
          pending: pendingVerifications
        },
        jobs: {
          total: totalJobs,
          active: activeJobs,
          draft: draftJobs
        },
        placements: {
          placed: placedStudents,
          seeking: seekingStudents,
          placementRate: totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0
        },
        applications: {
          total: totalApplications,
          ...applicationsByStatus
        }
      },
      recentActivities: {
        users: recentUsers,
        jobs: recentJobs
      }
    }
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    role,
    isActive,
    isVerified,
    search
  } = req.query;

  const query = {};

  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (isVerified !== undefined) query.isVerified = isVerified === 'true';
  if (search) {
    query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      users,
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

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive, isVerified } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (isActive !== undefined) user.isActive = isActive;
  if (isVerified !== undefined) user.isVerified = isVerified;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User status updated successfully',
    data: user
  });
});

// @desc    Get company verification requests
// @route   GET /api/admin/company-verifications
// @access  Private (Admin)
const getCompanyVerifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status = 'pending' } = req.query;

  const query = {};
  if (status === 'pending') {
    query['verificationInfo.isVerified'] = false;
  } else if (status === 'verified') {
    query['verificationInfo.isVerified'] = true;
  }

  const companies = await Company.find(query)
    .populate('user', 'name email createdAt')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Company.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      companies,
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

// @desc    Verify/Reject company
// @route   PUT /api/admin/companies/:id/verify
// @access  Private (Admin)
const verifyCompany = asyncHandler(async (req, res) => {
  const { isVerified, rejectionReason } = req.body;

  const company = await Company.findById(req.params.id).populate('user');
  if (!company) {
    throw new AppError('Company not found', 404);
  }

  company.verificationInfo.isVerified = isVerified;
  company.verificationInfo.verifiedBy = req.user._id;
  company.verificationInfo.verifiedAt = new Date();

  await company.save();

  // Send notification email
  const emailData = {
    name: company.user.name,
    companyName: company.companyInfo.name,
    status: isVerified ? 'approved' : 'rejected',
    reason: rejectionReason || ''
  };

  try {
    await sendEmail({
      to: company.user.email,
      subject: `Company Verification ${isVerified ? 'Approved' : 'Rejected'}`,
      template: 'company-verification',
      data: emailData
    });
  } catch (error) {
    console.error('Email sending failed:', error);
  }

  res.status(200).json({
    success: true,
    message: `Company ${isVerified ? 'verified' : 'rejected'} successfully`,
    data: company
  });
});

// @desc    Get placement analytics
// @route   GET /api/admin/analytics/placements
// @access  Private (Admin)
const getPlacementAnalytics = asyncHandler(async (req, res) => {
  // Placement statistics by batch
  const placementsByBatch = await Student.aggregate([
    {
      $group: {
        _id: '$academicInfo.batch',
        total: { $sum: 1 },
        placed: {
          $sum: {
            $cond: [{ $eq: ['$placementInfo.placementStatus', 'placed'] }, 1, 0]
          }
        }
      }
    },
    {
      $addFields: {
        placementRate: {
          $multiply: [{ $divide: ['$placed', '$total'] }, 100]
        }
      }
    },
    { $sort: { _id: -1 } }
  ]);

  // Placement statistics by branch
  const placementsByBranch = await Student.aggregate([
    {
      $group: {
        _id: '$academicInfo.branch',
        total: { $sum: 1 },
        placed: {
          $sum: {
            $cond: [{ $eq: ['$placementInfo.placementStatus', 'placed'] }, 1, 0]
          }
        }
      }
    },
    {
      $addFields: {
        placementRate: {
          $multiply: [{ $divide: ['$placed', '$total'] }, 100]
        }
      }
    },
    { $sort: { placementRate: -1 } }
  ]);

  // Package distribution
  const packageDistribution = await Student.aggregate([
    { $match: { 'placementInfo.offers.0': { $exists: true } } },
    { $unwind: '$placementInfo.offers' },
    { $match: { 'placementInfo.offers.status': 'accepted' } },
    {
      $group: {
        _id: {
          $switch: {
            branches: [
              { case: { $lt: ['$placementInfo.offers.package.ctc', 300000] }, then: '0-3 LPA' },
              { case: { $lt: ['$placementInfo.offers.package.ctc', 500000] }, then: '3-5 LPA' },
              { case: { $lt: ['$placementInfo.offers.package.ctc', 700000] }, then: '5-7 LPA' },
              { case: { $lt: ['$placementInfo.offers.package.ctc', 1000000] }, then: '7-10 LPA' },
              { case: { $lt: ['$placementInfo.offers.package.ctc', 1500000] }, then: '10-15 LPA' }
            ],
            default: '15+ LPA'
          }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Top recruiting companies
  const topCompanies = await Student.aggregate([
    { $match: { 'placementInfo.offers.0': { $exists: true } } },
    { $unwind: '$placementInfo.offers' },
    { $match: { 'placementInfo.offers.status': 'accepted' } },
    {
      $lookup: {
        from: 'companies',
        localField: 'placementInfo.offers.company',
        foreignField: '_id',
        as: 'company'
      }
    },
    { $unwind: '$company' },
    {
      $group: {
        _id: '$company._id',
        companyName: { $first: '$company.companyInfo.name' },
        hiresCount: { $sum: 1 },
        avgPackage: { $avg: '$placementInfo.offers.package.ctc' },
        maxPackage: { $max: '$placementInfo.offers.package.ctc' }
      }
    },
    { $sort: { hiresCount: -1 } },
    { $limit: 10 }
  ]);

  res.status(200).json({
    success: true,
    data: {
      placementsByBatch,
      placementsByBranch,
      packageDistribution,
      topCompanies
    }
  });
});

// @desc    Send bulk notification
// @route   POST /api/admin/notifications/send
// @access  Private (Admin)
const sendBulkNotification = asyncHandler(async (req, res) => {
  const {
    title,
    message,
    type = 'announcement',
    recipients,
    channels = ['in-app'],
    scheduledAt
  } = req.body;

  const notification = new Notification({
    title,
    message,
    type,
    sender: req.user._id,
    recipients,
    delivery: {
      channels,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
      status: 'scheduled'
    }
  });

  await notification.save();

  // If immediate delivery, process now
  if (!scheduledAt || new Date(scheduledAt) <= new Date()) {
    // Process notification delivery
    // This would be handled by a background job in production
    notification.delivery.status = 'sent';
    notification.delivery.sentAt = new Date();
    await notification.save();

    // Send real-time notifications via socket
    if (recipients.type === 'all') {
      req.io.emit('notification', {
        title,
        message,
        type,
        timestamp: new Date()
      });
    } else if (recipients.type === 'role-based') {
      recipients.roles.forEach(role => {
        req.io.to(`role_${role}`).emit('notification', {
          title,
          message,
          type,
          timestamp: new Date()
        });
      });
    }
  }

  res.status(201).json({
    success: true,
    message: 'Notification scheduled successfully',
    data: notification
  });
});

// @desc    Get system statistics
// @route   GET /api/admin/statistics
// @access  Private (Admin)
const getSystemStatistics = asyncHandler(async (req, res) => {
  const { period = '30' } = req.query; // days
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(period));

  // User registrations over time
  const userRegistrations = await User.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Job postings over time
  const jobPostings = await Job.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Applications over time
  const applicationStats = await Job.aggregate([
    { $unwind: '$applications' },
    { $match: { 'applications.appliedAt': { $gte: startDate } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$applications.appliedAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.status(200).json({
    success: true,
    data: {
      userRegistrations,
      jobPostings,
      applicationStats,
      period: parseInt(period)
    }
  });
});

// @desc    Export data
// @route   GET /api/admin/export/:type
// @access  Private (Admin)
const exportData = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const { format = 'json' } = req.query;

  let data = [];
  let filename = '';

  switch (type) {
    case 'students':
      data = await Student.find()
        .populate('user', 'name email phone')
        .select('studentId academicInfo placementInfo user');
      filename = `students_${Date.now()}`;
      break;

    case 'companies':
      data = await Company.find()
        .populate('user', 'name email')
        .select('companyInfo contactInfo verificationInfo statistics user');
      filename = `companies_${Date.now()}`;
      break;

    case 'jobs':
      data = await Job.find()
        .populate('company', 'companyInfo.name')
        .select('title company status compensation eligibilityCriteria statistics createdAt');
      filename = `jobs_${Date.now()}`;
      break;

    case 'placements':
      data = await Student.find({ 'placementInfo.placementStatus': 'placed' })
        .populate('user', 'name email')
        .populate('placementInfo.offers.company', 'companyInfo.name')
        .select('studentId academicInfo placementInfo user');
      filename = `placements_${Date.now()}`;
      break;

    default:
      throw new AppError('Invalid export type', 400);
  }

  if (format === 'csv') {
    // Convert to CSV format (simplified)
    const csv = convertToCSV(data);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}.csv`);
    return res.send(csv);
  }

  res.status(200).json({
    success: true,
    data,
    count: data.length,
    exportedAt: new Date(),
    type
  });
});

// Helper function to convert data to CSV
const convertToCSV = (data) => {
  if (!data.length) return '';
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        return typeof value === 'object' ? JSON.stringify(value) : value;
      }).join(',')
    )
  ].join('\n');
  
  return csvContent;
};

// Routes
router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/company-verifications', getCompanyVerifications);
router.put('/companies/:id/verify', verifyCompany);
router.get('/analytics/placements', getPlacementAnalytics);
router.post('/notifications/send', sendBulkNotification);
router.get('/statistics', getSystemStatistics);
router.get('/export/:type', exportData);

module.exports = router;