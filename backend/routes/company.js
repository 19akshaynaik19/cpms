const express = require('express');
const { body, validationResult } = require('express-validator');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Student = require('../models/Student');
const User = require('../models/User');
const { protect, authorize, requireVerifiedCompany } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { uploadLogo, uploadDocuments } = require('../middleware/upload');
const { cloudinaryUpload, cloudinaryDelete } = require('../utils/cloudinary');

const router = express.Router();

// All routes are protected and for companies only
router.use(protect);
router.use(authorize('company'));

// @desc    Get company profile
// @route   GET /api/company/profile
// @access  Private (Company)
const getProfile = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ user: req.user._id })
    .populate('user', '-password')
    .populate('ratings.student', 'user')
    .populate({
      path: 'ratings.student',
      populate: {
        path: 'user',
        select: 'name avatar'
      }
    });

  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  res.status(200).json({
    success: true,
    data: company
  });
});

// @desc    Update company profile
// @route   PUT /api/company/profile
// @access  Private (Company)
const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'companyInfo',
    'contactInfo',
    'preferences',
    'socialMedia',
    'settings'
  ];

  // Filter request body to only include allowed updates
  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const company = await Company.findOneAndUpdate(
    { user: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('user', '-password');

  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: company
  });
});

// @desc    Upload company logo
// @route   POST /api/company/upload-logo
// @access  Private (Company)
const uploadCompanyLogo = [
  uploadLogo,
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please upload a logo file', 400);
    }

    const company = await Company.findOne({ user: req.user._id });
    if (!company) {
      throw new AppError('Company profile not found', 404);
    }

    try {
      // Delete old logo if exists
      if (company.companyInfo.logo.public_id) {
        await cloudinaryDelete(company.companyInfo.logo.public_id);
      }

      // Upload new logo to Cloudinary
      const result = await cloudinaryUpload(req.file.buffer, {
        folder: 'cpms/company-logos',
        width: 300,
        height: 300,
        crop: 'fit',
        quality: 'auto',
        fetch_format: 'auto'
      });

      // Update company profile
      company.companyInfo.logo = {
        public_id: result.public_id,
        url: result.secure_url
      };

      await company.save();

      res.status(200).json({
        success: true,
        message: 'Logo uploaded successfully',
        data: {
          logo: company.companyInfo.logo
        }
      });
    } catch (error) {
      console.error('Logo upload error:', error);
      throw new AppError('Failed to upload logo', 500);
    }
  })
];

// @desc    Create job posting
// @route   POST /api/company/jobs
// @access  Private (Company)
const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  if (!company.verificationInfo.isVerified) {
    throw new AppError('Company must be verified to post jobs', 403);
  }

  const jobData = {
    ...req.body,
    company: company._id,
    createdBy: req.user._id
  };

  const job = new Job(jobData);
  await job.save();

  // Update company statistics
  company.statistics.totalJobsPosted += 1;
  await company.save();

  // Populate company info for response
  await job.populate('company', 'companyInfo.name companyInfo.logo');

  res.status(201).json({
    success: true,
    message: 'Job posted successfully',
    data: job
  });
});

// @desc    Get company jobs
// @route   GET /api/company/jobs
// @access  Private (Company)
const getJobs = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  const {
    page = 1,
    limit = 10,
    status,
    search
  } = req.query;

  const query = { company: company._id };

  if (status) {
    query.status = status;
  }

  if (search) {
    query.$text = { $search: search };
  }

  const jobs = await Job.find(query)
    .populate('company', 'companyInfo.name companyInfo.logo')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Job.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      jobs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    }
  });
});

// @desc    Get job applications
// @route   GET /api/company/jobs/:jobId/applications
// @access  Private (Company)
const getJobApplications = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { status, page = 1, limit = 10, sortBy = 'appliedAt' } = req.query;

  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  const job = await Job.findOne({ _id: jobId, company: company._id });
  if (!job) {
    throw new AppError('Job not found', 404);
  }

  let applications = job.applications;

  // Filter by status if provided
  if (status) {
    applications = applications.filter(app => app.status === status);
  }

  // Sort applications
  applications.sort((a, b) => {
    if (sortBy === 'appliedAt') {
      return new Date(b.appliedAt) - new Date(a.appliedAt);
    }
    return 0;
  });

  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedApplications = applications.slice(startIndex, endIndex);

  // Populate student details
  await Job.populate(paginatedApplications, {
    path: 'student',
    select: 'user studentId academicInfo professionalInfo',
    populate: {
      path: 'user',
      select: 'name email phone avatar'
    }
  });

  res.status(200).json({
    success: true,
    data: {
      job: {
        _id: job._id,
        title: job.title,
        status: job.status
      },
      applications: paginatedApplications,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(applications.length / limit),
        total: applications.length,
        hasNext: endIndex < applications.length,
        hasPrev: page > 1
      }
    }
  });
});

// @desc    Update application status
// @route   PUT /api/company/jobs/:jobId/applications/:applicationId
// @access  Private (Company)
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { jobId, applicationId } = req.params;
  const { status, feedback, roundData } = req.body;

  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  const job = await Job.findOne({ _id: jobId, company: company._id });
  if (!job) {
    throw new AppError('Job not found', 404);
  }

  const application = job.applications.id(applicationId);
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  // Update application status
  application.status = status;
  if (feedback) {
    application.notes = feedback;
  }

  // Add round data if provided
  if (roundData) {
    application.rounds.push(roundData);
  }

  await job.save();

  // Update student application status
  const student = await Student.findById(application.student);
  if (student) {
    const studentApplication = student.applications.find(
      app => app.job.toString() === jobId
    );
    if (studentApplication) {
      studentApplication.status = status;
      if (roundData) {
        studentApplication.rounds.push(roundData);
      }
      await student.save();
    }

    // Send notification to student
    req.io.to(`user_${student.user}`).emit('application_update', {
      jobId: job._id,
      jobTitle: job.title,
      companyName: company.companyInfo.name,
      status,
      feedback
    });
  }

  res.status(200).json({
    success: true,
    message: 'Application status updated successfully',
    data: {
      applicationId,
      status,
      feedback
    }
  });
});

// @desc    Shortlist candidates
// @route   POST /api/company/jobs/:jobId/shortlist
// @access  Private (Company)
const shortlistCandidates = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { applicationIds, roundName, scheduledDate } = req.body;

  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  const job = await Job.findOne({ _id: jobId, company: company._id });
  if (!job) {
    throw new AppError('Job not found', 404);
  }

  const shortlistedCount = applicationIds.length;
  let updatedApplications = 0;

  for (const applicationId of applicationIds) {
    const application = job.applications.id(applicationId);
    if (application && application.status === 'applied') {
      application.status = 'shortlisted';
      application.rounds.push({
        roundNumber: application.rounds.length + 1,
        roundName: roundName || 'Shortlisted',
        status: 'scheduled',
        scheduledAt: scheduledDate ? new Date(scheduledDate) : new Date()
      });
      updatedApplications++;

      // Update student application
      const student = await Student.findById(application.student);
      if (student) {
        const studentApplication = student.applications.find(
          app => app.job.toString() === jobId
        );
        if (studentApplication) {
          studentApplication.status = 'shortlisted';
          studentApplication.rounds.push({
            roundNumber: studentApplication.rounds.length + 1,
            roundName: roundName || 'Shortlisted',
            status: 'scheduled',
            scheduledAt: scheduledDate ? new Date(scheduledDate) : new Date()
          });
          await student.save();
        }

        // Send notification
        req.io.to(`user_${student.user}`).emit('application_update', {
          jobId: job._id,
          jobTitle: job.title,
          companyName: company.companyInfo.name,
          status: 'shortlisted',
          roundName
        });
      }
    }
  }

  await job.save();

  res.status(200).json({
    success: true,
    message: `${updatedApplications} candidates shortlisted successfully`,
    data: {
      shortlistedCount: updatedApplications,
      totalRequested: shortlistedCount
    }
  });
});

// @desc    Get company dashboard
// @route   GET /api/company/dashboard
// @access  Private (Company)
const getDashboard = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  // Get job statistics
  const totalJobs = await Job.countDocuments({ company: company._id });
  const activeJobs = await Job.countDocuments({ company: company._id, status: 'active' });
  const draftJobs = await Job.countDocuments({ company: company._id, status: 'draft' });

  // Get application statistics
  const jobs = await Job.find({ company: company._id });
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

  // Get recent applications
  const recentApplications = [];
  jobs.forEach(job => {
    job.applications.forEach(app => {
      recentApplications.push({
        ...app.toObject(),
        jobTitle: job.title,
        jobId: job._id
      });
    });
  });

  recentApplications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
  const recentApplicationsLimited = recentApplications.slice(0, 10);

  // Populate student details for recent applications
  await Job.populate(recentApplicationsLimited, {
    path: 'student',
    select: 'user studentId academicInfo',
    populate: {
      path: 'user',
      select: 'name avatar'
    }
  });

  res.status(200).json({
    success: true,
    data: {
      company: {
        name: company.companyInfo.name,
        logo: company.companyInfo.logo,
        isVerified: company.verificationInfo.isVerified,
        industry: company.companyInfo.industry
      },
      statistics: {
        totalJobs,
        activeJobs,
        draftJobs,
        totalApplications,
        applicationsByStatus,
        averageRating: company.averageRating,
        totalReviews: company.totalReviews
      },
      recentApplications: recentApplicationsLimited.slice(0, 5),
      recentJobs: jobs
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(job => ({
          _id: job._id,
          title: job.title,
          status: job.status,
          applicationsCount: job.applications.length,
          createdAt: job.createdAt,
          applicationDeadline: job.applicationDetails.applicationDeadline
        }))
    }
  });
});

// @desc    Get company analytics
// @route   GET /api/company/analytics
// @access  Private (Company)
const getAnalytics = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ user: req.user._id });
  if (!company) {
    throw new AppError('Company profile not found', 404);
  }

  const jobs = await Job.find({ company: company._id });

  // Applications over time (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const applicationsOverTime = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    let count = 0;
    jobs.forEach(job => {
      count += job.applications.filter(app => 
        new Date(app.appliedAt) >= monthStart && new Date(app.appliedAt) <= monthEnd
      ).length;
    });

    applicationsOverTime.push({
      month: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
      applications: count
    });
  }

  // Applications by branch
  const applicationsByBranch = {};
  for (const job of jobs) {
    for (const application of job.applications) {
      const student = await Student.findById(application.student).select('academicInfo.branch');
      if (student) {
        const branch = student.academicInfo.branch;
        applicationsByBranch[branch] = (applicationsByBranch[branch] || 0) + 1;
      }
    }
  }

  // Conversion rates
  let totalApplications = 0;
  let totalShortlisted = 0;
  let totalSelected = 0;

  jobs.forEach(job => {
    totalApplications += job.applications.length;
    totalShortlisted += job.applications.filter(app => 
      ['shortlisted', 'interviewed', 'selected'].includes(app.status)
    ).length;
    totalSelected += job.applications.filter(app => app.status === 'selected').length;
  });

  const shortlistRate = totalApplications > 0 ? (totalShortlisted / totalApplications * 100).toFixed(2) : 0;
  const selectionRate = totalApplications > 0 ? (totalSelected / totalApplications * 100).toFixed(2) : 0;

  res.status(200).json({
    success: true,
    data: {
      applicationsOverTime,
      applicationsByBranch: Object.entries(applicationsByBranch).map(([branch, count]) => ({
        branch,
        count
      })),
      conversionRates: {
        shortlistRate: parseFloat(shortlistRate),
        selectionRate: parseFloat(selectionRate)
      },
      summary: {
        totalJobs: jobs.length,
        totalApplications,
        totalShortlisted,
        totalSelected
      }
    }
  });
});

// Routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-logo', ...uploadCompanyLogo);
router.post('/jobs', requireVerifiedCompany, createJob);
router.get('/jobs', getJobs);
router.get('/jobs/:jobId/applications', getJobApplications);
router.put('/jobs/:jobId/applications/:applicationId', updateApplicationStatus);
router.post('/jobs/:jobId/shortlist', shortlistCandidates);
router.get('/dashboard', getDashboard);
router.get('/analytics', getAnalytics);

module.exports = router;