const express = require('express');
const Application = require('../models/Application');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/applications
// @desc    Get applications (admin only)
// @access  Private (Admin)
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, jobId, studentId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (jobId) query.job = jobId;
    if (studentId) query.student = studentId;

    const applications = await Application.find(query)
      .populate('student', 'personalInfo academicInfo')
      .populate('job', 'title company')
      .populate('company', 'companyInfo.name')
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
