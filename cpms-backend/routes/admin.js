const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin)
router.get('/dashboard', auth, authorize('admin'), async (req, res) => {
  try {
    // Get overall statistics
    const totalStudents = await Student.countDocuments();
    const totalCompanies = await Company.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Get placement statistics
    const placedStudents = await Student.countDocuments({ placementStatus: 'Placed' });
    const unplacedStudents = await Student.countDocuments({ placementStatus: 'Not Placed' });

    // Get branch-wise statistics
    const branchStats = await Student.aggregate([
      {
        $group: {
          _id: '$academicInfo.branch',
          total: { $sum: 1 },
          placed: {
            $sum: { $cond: [{ $eq: ['$placementStatus', 'Placed'] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          branch: '$_id',
          total: 1,
          placed: 1,
          placementRate: {
            $multiply: [{ $divide: ['$placed', '$total'] }, 100]
          }
        }
      }
    ]);

    // Get recent activities
    const recentApplications = await Application.find()
      .populate('student', 'personalInfo.firstName personalInfo.lastName')
      .populate('job', 'title')
      .populate('company', 'companyInfo.name')
      .sort({ appliedAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalCompanies,
          totalJobs,
          totalApplications,
          placedStudents,
          unplacedStudents,
          placementRate: totalStudents > 0 ? (placedStudents / totalStudents * 100).toFixed(2) : 0
        },
        branchStats,
        recentApplications
      }
    });

  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/admin/students
// @desc    Get all students with pagination
// @access  Private (Admin)
router.get('/students', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, branch, status, search } = req.query;

    const query = {};
    if (branch) query['academicInfo.branch'] = branch;
    if (status) query.placementStatus = status;
    if (search) {
      query.$or = [
        { 'personalInfo.firstName': { $regex: search, $options: 'i' } },
        { 'personalInfo.lastName': { $regex: search, $options: 'i' } },
        { 'academicInfo.enrollmentNumber': { $regex: search, $options: 'i' } }
      ];
    }

    const students = await Student.find(query)
      .populate('user', 'email isActive')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Student.countDocuments(query);

    res.json({
      success: true,
      data: {
        students,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/admin/companies
// @desc    Get all companies with pagination
// @access  Private (Admin)
router.get('/companies', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, verified, search } = req.query;

    const query = {};
    if (verified !== undefined) query['verification.isVerified'] = verified === 'true';
    if (search) {
      query['companyInfo.name'] = { $regex: search, $options: 'i' };
    }

    const companies = await Company.find(query)
      .populate('user', 'email isActive')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Company.countDocuments(query);

    res.json({
      success: true,
      data: {
        companies,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/companies/:id/verify
// @desc    Verify a company
// @access  Private (Admin)
router.put('/companies/:id/verify', auth, authorize('admin'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    company.verification.isVerified = true;
    company.verification.verifiedBy = req.user.id;
    company.verification.verifiedAt = new Date();

    await company.save();

    res.json({
      success: true,
      message: 'Company verified successfully',
      data: { company }
    });

  } catch (error) {
    console.error('Verify company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
