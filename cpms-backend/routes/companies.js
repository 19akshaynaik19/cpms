const express = require('express');
const { body, validationResult } = require('express-validator');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/companies/profile
// @desc    Get company profile
// @access  Private (Company)
router.get('/profile', auth, authorize('company'), async (req, res) => {
  try {
    const company = await Company.findOne({ user: req.user.id })
      .populate('user', 'email isActive lastLogin');

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    res.json({
      success: true,
      data: { company }
    });

  } catch (error) {
    console.error('Get company profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/companies/profile
// @desc    Update company profile
// @access  Private (Company)
router.put('/profile', auth, authorize('company'), async (req, res) => {
  try {
    const company = await Company.findOne({ user: req.user.id });
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    // Update profile
    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        company[key] = { ...company[key], ...updates[key] };
      }
    });

    await company.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { company }
    });

  } catch (error) {
    console.error('Update company profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/companies/jobs
// @desc    Create a new job posting
// @access  Private (Company)
router.post('/jobs', auth, authorize('company'), [
  body('title').notEmpty().trim(),
  body('description').notEmpty(),
  body('requirements.minCGPA').isFloat({ min: 0, max: 10 }),
  body('package.min').isNumeric(),
  body('package.max').isNumeric(),
  body('applicationDeadline').isISO8601(),
  body('driveDate').isISO8601()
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

    const company = await Company.findOne({ user: req.user.id });
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const jobData = {
      ...req.body,
      company: company._id
    };

    const job = new Job(jobData);
    await job.save();

    // Update company stats
    company.stats.totalJobsPosted += 1;
    await company.save();

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      data: { job }
    });

  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/companies/jobs
// @desc    Get company's job postings
// @access  Private (Company)
router.get('/jobs', auth, authorize('company'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const company = await Company.findOne({ user: req.user.id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const query = { company: company._id };
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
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

// @route   GET /api/companies/applications
// @desc    Get applications for company's jobs
// @access  Private (Company)
router.get('/applications', auth, authorize('company'), async (req, res) => {
  try {
    const { page = 1, limit = 10, jobId, status } = req.query;
    const company = await Company.findOne({ user: req.user.id });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company profile not found'
      });
    }

    const query = { company: company._id };
    if (jobId) {
      query.job = jobId;
    }
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('student', 'personalInfo academicInfo')
      .populate('job', 'title')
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

module.exports = router;
