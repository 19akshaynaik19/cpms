const express = require('express');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/students/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', auth, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id })
      .populate('user', 'email isActive lastLogin');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.json({
      success: true,
      data: { student }
    });

  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/students/profile
// @desc    Update student profile
// @access  Private (Student)
router.put('/profile', auth, authorize('student'), [
  body('personalInfo.firstName').optional().trim().isLength({ min: 2 }),
  body('personalInfo.lastName').optional().trim().isLength({ min: 2 }),
  body('personalInfo.phone').optional().isMobilePhone(),
  body('academicInfo.cgpa').optional().isFloat({ min: 0, max: 10 }),
  body('academicInfo.backlogs').optional().isInt({ min: 0 }),
  body('academicInfo.activeBacklogs').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Update profile
    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        student[key] = { ...student[key], ...updates[key] };
      }
    });

    await student.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { student }
    });

  } catch (error) {
    console.error('Update student profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/students/resume
// @desc    Upload resume
// @access  Private (Student)
router.post('/resume', auth, authorize('student'), async (req, res) => {
  try {
    const { resumeUrl, fileName } = req.body;

    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Update resume info
    student.resume = {
      url: resumeUrl,
      fileName: fileName,
      uploadedAt: new Date()
    };

    await student.save();

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      data: { resume: student.resume }
    });

  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/students/jobs
// @desc    Get available jobs for student
// @access  Private (Student)
router.get('/jobs', auth, authorize('student'), async (req, res) => {
  try {
    const { page = 1, limit = 10, branch, jobType, status } = req.query;
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Build query
    const query = { status: 'Active' };
    
    if (branch) {
      query['requirements.branches'] = branch;
    }
    
    if (jobType) {
      query.jobType = jobType;
    }

    // Add eligibility filters
    query['requirements.minCGPA'] = { $lte: student.academicInfo.cgpa };
    query['requirements.maxBacklogs'] = { $gte: student.academicInfo.activeBacklogs };
    
    if (student.academicInfo.branch) {
      query['requirements.branches'] = student.academicInfo.branch;
    }

    const jobs = await Job.find(query)
      .populate('company', 'companyInfo.name companyInfo.logo companyInfo.industry')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/students/apply
// @desc    Apply for a job
// @access  Private (Student)
router.post('/apply', auth, authorize('student'), [
  body('jobId').isMongoId(),
  body('coverLetter').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { jobId, coverLetter, additionalDocuments } = req.body;

    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const job = await Job.findById(jobId).populate('company');
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      student: student._id,
      job: jobId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'Already applied for this job'
      });
    }

    // Check eligibility
    const eligibility = student.checkEligibility(job.requirements);
    if (!eligibility.isEligible) {
      return res.status(400).json({
        success: false,
        message: 'Not eligible for this job',
        reasons: eligibility.reasons
      });
    }

    // Create application
    const application = new Application({
      student: student._id,
      job: jobId,
      company: job.company._id,
      coverLetter,
      additionalDocuments,
      resume: student.resume,
      screening: {
        isEligible: true,
        eligibilityReasons: []
      }
    });

    await application.save();

    // Update job application count
    job.applicationCount += 1;
    await job.save();

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { application }
    });

  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/students/applications
// @desc    Get student's applications
// @access  Private (Student)
router.get('/applications', auth, authorize('student'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const query = { student: student._id };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('job', 'title description package location jobType')
      .populate('company', 'companyInfo.name companyInfo.logo')
      .sort({ appliedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Application.countDocuments(query);

    res.json({
      success: true,
      data: {
        applications,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/students/dashboard
// @desc    Get student dashboard data
// @access  Private (Student)
router.get('/dashboard', auth, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Get application statistics
    const totalApplications = await Application.countDocuments({ student: student._id });
    const shortlistedApplications = await Application.countDocuments({ 
      student: student._id, 
      status: 'Shortlisted' 
    });
    const selectedApplications = await Application.countDocuments({ 
      student: student._id, 
      status: 'Selected' 
    });

    // Get recent applications
    const recentApplications = await Application.find({ student: student._id })
      .populate('job', 'title company')
      .populate('company', 'companyInfo.name')
      .sort({ appliedAt: -1 })
      .limit(5);

    // Get upcoming drives
    const upcomingDrives = await Job.find({
      status: 'Active',
      driveDate: { $gte: new Date() },
      'requirements.branches': student.academicInfo.branch
    })
      .populate('company', 'companyInfo.name')
      .sort({ driveDate: 1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        student: {
          name: student.fullName,
          branch: student.academicInfo.branch,
          cgpa: student.academicInfo.cgpa,
          placementStatus: student.placementStatus
        },
        stats: {
          totalApplications,
          shortlistedApplications,
          selectedApplications,
          placementRate: totalApplications > 0 ? (selectedApplications / totalApplications * 100).toFixed(2) : 0
        },
        recentApplications,
        upcomingDrives
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
