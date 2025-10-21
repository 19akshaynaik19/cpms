const express = require('express');
const Job = require('../models/Job');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/drives
// @desc    Get all placement drives
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { page = 1, limit = 10, branch, date, status } = req.query;

    const query = {};
    
    if (branch) query['requirements.branches'] = branch;
    if (status) query.status = status;
    if (date) {
      const targetDate = new Date(date);
      query.driveDate = {
        $gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        $lt: new Date(targetDate.setHours(23, 59, 59, 999))
      };
    }

    const drives = await Job.find(query)
      .populate('company', 'companyInfo.name companyInfo.logo companyInfo.industry')
      .sort({ driveDate: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      data: {
        drives,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get drives error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
