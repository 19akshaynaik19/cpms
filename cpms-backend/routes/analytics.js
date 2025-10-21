const express = require('express');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/placement-stats
// @desc    Get placement statistics
// @access  Private (Admin)
router.get('/placement-stats', auth, authorize('admin'), async (req, res) => {
  try {
    const { year, branch } = req.query;

    const matchStage = {};
    if (year) {
      matchStage.createdAt = {
        $gte: new Date(`${year}-01-01`),
        $lt: new Date(`${parseInt(year) + 1}-01-01`)
      };
    }
    if (branch) {
      matchStage['academicInfo.branch'] = branch;
    }

    const stats = await Student.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          placed: {
            $sum: { $cond: [{ $eq: ['$placementStatus', 'Placed'] }, 1, 0] }
          },
          multipleOffers: {
            $sum: { $cond: [{ $eq: ['$placementStatus', 'Multiple Offers'] }, 1, 0] }
          },
          notPlaced: {
            $sum: { $cond: [{ $eq: ['$placementStatus', 'Not Placed'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: { stats: stats[0] || { total: 0, placed: 0, multipleOffers: 0, notPlaced: 0 } }
    });

  } catch (error) {
    console.error('Get placement stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
