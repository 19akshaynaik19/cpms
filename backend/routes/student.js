const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const Job = require('../models/Job');
const User = require('../models/User');
const { protect, authorize, requireCompleteProfile } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { uploadResume, uploadAvatar, uploadCertificates } = require('../middleware/upload');
const { cloudinaryUpload, cloudinaryDelete } = require('../utils/cloudinary');
const { parseResume } = require('../utils/resumeParser');

const router = express.Router();

// All routes are protected and for students only
router.use(protect);
router.use(authorize('student'));

// @desc    Get student profile
// @route   GET /api/student/profile
// @access  Private (Student)
const getProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id })
    .populate('user', '-password')
    .populate('applications.job', 'title company status')
    .populate('placementInfo.offers.company', 'companyInfo.name companyInfo.logo');

  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  res.status(200).json({
    success: true,
    data: student
  });
});

// @desc    Update student profile
// @route   PUT /api/student/profile
// @access  Private (Student)
const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'personalInfo',
    'academicInfo',
    'professionalInfo.skills',
    'professionalInfo.projects',
    'professionalInfo.certifications',
    'professionalInfo.achievements',
    'professionalInfo.socialProfiles',
    'professionalInfo.internships',
    'placementInfo.preferences',
    'settings'
  ];

  // Filter request body to only include allowed updates
  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.some(allowed => key.startsWith(allowed.split('.')[0]))) {
      updates[key] = req.body[key];
    }
  });

  const student = await Student.findOneAndUpdate(
    { user: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('user', '-password');

  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: student
  });
});

// @desc    Upload resume
// @route   POST /api/student/upload-resume
// @access  Private (Student)
const uploadResumeFile = [
  uploadResume,
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please upload a resume file', 400);
    }

    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    try {
      // Delete old resume if exists
      if (student.professionalInfo.resume.public_id) {
        await cloudinaryDelete(student.professionalInfo.resume.public_id);
      }

      // Upload new resume to Cloudinary
      const result = await cloudinaryUpload(req.file.buffer, {
        folder: 'cpms/resumes',
        resource_type: 'raw',
        public_id: `resume_${req.user._id}_${Date.now()}`
      });

      // Parse resume content
      let parsedData = {};
      try {
        parsedData = await parseResume(req.file.buffer, req.file.mimetype);
      } catch (parseError) {
        console.error('Resume parsing failed:', parseError);
        // Continue without parsed data if parsing fails
      }

      // Update student profile
      student.professionalInfo.resume = {
        public_id: result.public_id,
        url: result.secure_url,
        uploadedAt: new Date(),
        parsed: parsedData
      };

      await student.save();

      res.status(200).json({
        success: true,
        message: 'Resume uploaded successfully',
        data: {
          resume: student.professionalInfo.resume,
          parsedData
        }
      });
    } catch (error) {
      console.error('Resume upload error:', error);
      throw new AppError('Failed to upload resume', 500);
    }
  })
];

// @desc    Upload avatar
// @route   POST /api/student/upload-avatar
// @access  Private (Student)
const uploadAvatarFile = [
  uploadAvatar,
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please upload an image file', 400);
    }

    try {
      // Delete old avatar if exists
      if (req.user.avatar.public_id) {
        await cloudinaryDelete(req.user.avatar.public_id);
      }

      // Upload new avatar to Cloudinary
      const result = await cloudinaryUpload(req.file.buffer, {
        folder: 'cpms/avatars',
        width: 300,
        height: 300,
        crop: 'fill',
        quality: 'auto',
        fetch_format: 'auto'
      });

      // Update user profile
      req.user.avatar = {
        public_id: result.public_id,
        url: result.secure_url
      };

      await req.user.save();

      res.status(200).json({
        success: true,
        message: 'Avatar uploaded successfully',
        data: {
          avatar: req.user.avatar
        }
      });
    } catch (error) {
      console.error('Avatar upload error:', error);
      throw new AppError('Failed to upload avatar', 500);
    }
  })
];

// @desc    Get eligible jobs
// @route   GET /api/student/eligible-jobs
// @access  Private (Student)
const getEligibleJobs = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  const {
    page = 1,
    limit = 10,
    category,
    jobType,
    workMode,
    minPackage,
    maxPackage,
    location,
    company,
    search
  } = req.query;

  // Build query for eligible jobs
  const query = {
    status: 'active',
    'applicationDetails.applicationDeadline': { $gt: new Date() },
    'eligibilityCriteria.branches': { $in: [student.academicInfo.branch] },
    'eligibilityCriteria.batches': { $in: [student.academicInfo.batch] },
    'eligibilityCriteria.minimumCGPA': { $lte: student.academicInfo.cgpa },
    'eligibilityCriteria.maximumBacklogs.current': { $gte: student.academicInfo.backlogs.current },
    'eligibilityCriteria.maximumBacklogs.history': { $gte: student.academicInfo.backlogs.history }
  };

  // Add filters
  if (category) query.category = category;
  if (jobType) query.jobType = jobType;
  if (workMode) query.workMode = workMode;
  if (minPackage) query['compensation.ctc.min'] = { $gte: parseInt(minPackage) };
  if (maxPackage) query['compensation.ctc.max'] = { $lte: parseInt(maxPackage) };
  if (location) query['location.city'] = new RegExp(location, 'i');
  if (company) query.company = company;
  if (search) {
    query.$text = { $search: search };
  }

  // Exclude jobs already applied to
  const appliedJobIds = student.applications.map(app => app.job);
  query._id = { $nin: appliedJobIds };

  const jobs = await Job.find(query)
    .populate('company', 'companyInfo.name companyInfo.logo companyInfo.industry')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-applications');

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

// @desc    Apply for a job
// @route   POST /api/student/apply/:jobId
// @access  Private (Student)
const applyForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter, additionalDocuments } = req.body;

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  const job = await Job.findById(jobId).populate('company');
  if (!job) {
    throw new AppError('Job not found', 404);
  }

  if (job.status !== 'active') {
    throw new AppError('Job is not active', 400);
  }

  if (new Date() > job.applicationDetails.applicationDeadline) {
    throw new AppError('Application deadline has passed', 400);
  }

  // Check eligibility
  const eligibilityCheck = job.isStudentEligible(student);
  if (!eligibilityCheck.eligible) {
    throw new AppError(`Not eligible: ${eligibilityCheck.reason}`, 400);
  }

  // Check if already applied
  const existingApplication = student.applications.find(
    app => app.job.toString() === jobId
  );
  if (existingApplication) {
    throw new AppError('Already applied for this job', 400);
  }

  // Add application to student
  student.applications.push({
    job: jobId,
    status: 'applied',
    appliedAt: new Date(),
    notes: coverLetter
  });

  // Add application to job
  await job.addApplication(student._id, {
    status: 'applied',
    documents: additionalDocuments || [],
    notes: coverLetter
  });

  await student.save();

  // Send notification to company
  req.io.to(`user_${job.company.user}`).emit('new_application', {
    jobId: job._id,
    jobTitle: job.title,
    studentId: student._id,
    studentName: req.user.name,
    appliedAt: new Date()
  });

  res.status(200).json({
    success: true,
    message: 'Application submitted successfully',
    data: {
      applicationId: student.applications[student.applications.length - 1]._id,
      jobTitle: job.title,
      companyName: job.company.companyInfo.name
    }
  });
});

// @desc    Get student applications
// @route   GET /api/student/applications
// @access  Private (Student)
const getApplications = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  let applications = student.applications;

  // Filter by status if provided
  if (status) {
    applications = applications.filter(app => app.status === status);
  }

  // Sort by application date (newest first)
  applications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedApplications = applications.slice(startIndex, endIndex);

  // Populate job details
  await Student.populate(paginatedApplications, {
    path: 'job',
    select: 'title company status compensation.ctc location applicationDetails.applicationDeadline',
    populate: {
      path: 'company',
      select: 'companyInfo.name companyInfo.logo'
    }
  });

  res.status(200).json({
    success: true,
    data: {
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

// @desc    Withdraw application
// @route   PUT /api/student/applications/:applicationId/withdraw
// @access  Private (Student)
const withdrawApplication = asyncHandler(async (req, res) => {
  const { applicationId } = req.params;

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  const application = student.applications.id(applicationId);
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (['selected', 'rejected'].includes(application.status)) {
    throw new AppError('Cannot withdraw application at this stage', 400);
  }

  application.status = 'withdrawn';
  await student.save();

  // Update job application status
  const job = await Job.findById(application.job);
  if (job) {
    const jobApplication = job.applications.find(
      app => app.student.toString() === student._id.toString()
    );
    if (jobApplication) {
      jobApplication.status = 'withdrawn';
      await job.save();
    }
  }

  res.status(200).json({
    success: true,
    message: 'Application withdrawn successfully'
  });
});

// @desc    Get dashboard data
// @route   GET /api/student/dashboard
// @access  Private (Student)
const getDashboard = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id })
    .populate('applications.job', 'title company status compensation.ctc applicationDetails.applicationDeadline')
    .populate('placementInfo.offers.company', 'companyInfo.name');

  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  // Get statistics
  const totalApplications = student.applications.length;
  const applicationsByStatus = student.applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  // Get recent applications (last 5)
  const recentApplications = student.applications
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
    .slice(0, 5);

  // Get upcoming deadlines
  const upcomingDeadlines = await Job.find({
    _id: { $nin: student.applications.map(app => app.job) },
    status: 'active',
    'applicationDetails.applicationDeadline': { 
      $gt: new Date(),
      $lt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next 7 days
    },
    'eligibilityCriteria.branches': student.academicInfo.branch,
    'eligibilityCriteria.batches': student.academicInfo.batch
  })
  .populate('company', 'companyInfo.name companyInfo.logo')
  .select('title company applicationDetails.applicationDeadline compensation.ctc')
  .limit(5);

  // Get profile completion percentage
  const requiredFields = [
    'studentId',
    'academicInfo.batch',
    'academicInfo.branch',
    'academicInfo.cgpa',
    'personalInfo.phone',
    'professionalInfo.resume.url'
  ];

  let completedFields = 0;
  requiredFields.forEach(field => {
    const value = field.split('.').reduce((obj, key) => obj?.[key], student);
    if (value) completedFields++;
  });

  const profileCompletion = Math.round((completedFields / requiredFields.length) * 100);

  res.status(200).json({
    success: true,
    data: {
      profile: {
        name: req.user.name,
        studentId: student.studentId,
        branch: student.academicInfo.branch,
        batch: student.academicInfo.batch,
        cgpa: student.academicInfo.cgpa,
        placementStatus: student.placementInfo.placementStatus,
        profileCompletion
      },
      statistics: {
        totalApplications,
        applicationsByStatus,
        totalOffers: student.placementInfo.offers.length,
        placementStatus: student.placementInfo.placementStatus
      },
      recentApplications,
      upcomingDeadlines,
      notifications: student.notifications
        .filter(n => !n.isRead)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
    }
  });
});

// @desc    Update placement status
// @route   PUT /api/student/placement-status
// @access  Private (Student)
const updatePlacementStatus = asyncHandler(async (req, res) => {
  const { placementStatus } = req.body;

  const allowedStatuses = ['seeking', 'placed', 'not-seeking', 'higher-studies'];
  if (!allowedStatuses.includes(placementStatus)) {
    throw new AppError('Invalid placement status', 400);
  }

  const student = await Student.findOneAndUpdate(
    { user: req.user._id },
    { 'placementInfo.placementStatus': placementStatus },
    { new: true }
  );

  if (!student) {
    throw new AppError('Student profile not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Placement status updated successfully',
    data: {
      placementStatus: student.placementInfo.placementStatus
    }
  });
});

// Routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-resume', ...uploadResumeFile);
router.post('/upload-avatar', ...uploadAvatarFile);
router.get('/eligible-jobs', getEligibleJobs);
router.post('/apply/:jobId', requireCompleteProfile, applyForJob);
router.get('/applications', getApplications);
router.put('/applications/:applicationId/withdraw', withdrawApplication);
router.get('/dashboard', getDashboard);
router.put('/placement-status', updatePlacementStatus);

module.exports = router;