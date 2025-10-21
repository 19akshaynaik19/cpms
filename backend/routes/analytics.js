const express = require('express');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Get placement analytics
// @route   GET /api/analytics/placements
// @access  Private (Admin)
const getPlacementAnalytics = [
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { year, branch, batch } = req.query;

    // Build query filters
    const studentQuery = {};
    if (branch) studentQuery['academicInfo.branch'] = branch;
    if (batch) studentQuery['academicInfo.batch'] = parseInt(batch);

    // Get placement statistics
    const totalStudents = await Student.countDocuments(studentQuery);
    const placedStudents = await Student.countDocuments({
      ...studentQuery,
      'placementInfo.placementStatus': 'placed'
    });
    const seekingStudents = await Student.countDocuments({
      ...studentQuery,
      'placementInfo.placementStatus': 'seeking'
    });

    const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0;

    // Placement by branch
    const placementByBranch = await Student.aggregate([
      { $match: batch ? { 'academicInfo.batch': parseInt(batch) } : {} },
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

    // Placement by batch
    const placementByBatch = await Student.aggregate([
      { $match: branch ? { 'academicInfo.branch': branch } : {} },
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

    // Package distribution
    const packageDistribution = await Student.aggregate([
      { 
        $match: { 
          ...studentQuery,
          'placementInfo.offers.0': { $exists: true } 
        } 
      },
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
          count: { $sum: 1 },
          avgPackage: { $avg: '$placementInfo.offers.package.ctc' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Top recruiting companies
    const topCompanies = await Student.aggregate([
      { 
        $match: { 
          ...studentQuery,
          'placementInfo.offers.0': { $exists: true } 
        } 
      },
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
          maxPackage: { $max: '$placementInfo.offers.package.ctc' },
          minPackage: { $min: '$placementInfo.offers.package.ctc' }
        }
      },
      { $sort: { hiresCount: -1 } },
      { $limit: 10 }
    ]);

    // Placement trends (last 5 years)
    const currentYear = new Date().getFullYear();
    const placementTrends = [];
    
    for (let i = 4; i >= 0; i--) {
      const targetYear = currentYear - i;
      const yearStudents = await Student.countDocuments({
        'academicInfo.batch': targetYear
      });
      const yearPlaced = await Student.countDocuments({
        'academicInfo.batch': targetYear,
        'placementInfo.placementStatus': 'placed'
      });
      
      placementTrends.push({
        year: targetYear,
        total: yearStudents,
        placed: yearPlaced,
        rate: yearStudents > 0 ? ((yearPlaced / yearStudents) * 100).toFixed(2) : 0
      });
    }

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalStudents,
          placedStudents,
          seekingStudents,
          placementRate: parseFloat(placementRate)
        },
        placementByBranch,
        placementByBatch,
        packageDistribution,
        topCompanies,
        placementTrends
      }
    });
  })
];

// @desc    Get recruitment analytics
// @route   GET /api/analytics/recruitment
// @access  Private (Admin)
const getRecruitmentAnalytics = [
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { year, company } = req.query;

    // Build query filters
    const jobQuery = {};
    if (year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31`);
      jobQuery.createdAt = { $gte: startDate, $lte: endDate };
    }
    if (company) jobQuery.company = company;

    // Job statistics
    const totalJobs = await Job.countDocuments(jobQuery);
    const activeJobs = await Job.countDocuments({ ...jobQuery, status: 'active' });
    const closedJobs = await Job.countDocuments({ ...jobQuery, status: 'closed' });

    // Application statistics
    const jobs = await Job.find(jobQuery);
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

    // Jobs by category
    const jobsByCategory = await Job.aggregate([
      { $match: jobQuery },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgPackage: { $avg: '$compensation.ctc.min' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Jobs by work mode
    const jobsByWorkMode = await Job.aggregate([
      { $match: jobQuery },
      {
        $group: {
          _id: '$workMode',
          count: { $sum: 1 }
        }
      }
    ]);

    // Company participation
    const companyParticipation = await Job.aggregate([
      { $match: jobQuery },
      {
        $lookup: {
          from: 'companies',
          localField: 'company',
          foreignField: '_id',
          as: 'companyInfo'
        }
      },
      { $unwind: '$companyInfo' },
      {
        $group: {
          _id: '$company',
          companyName: { $first: '$companyInfo.companyInfo.name' },
          jobsPosted: { $sum: 1 },
          totalApplications: { $sum: { $size: '$applications' } },
          avgPackage: { $avg: '$compensation.ctc.min' }
        }
      },
      { $sort: { jobsPosted: -1 } },
      { $limit: 15 }
    ]);

    // Monthly job posting trends
    const monthlyTrends = await Job.aggregate([
      { $match: jobQuery },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          jobsPosted: { $sum: 1 },
          totalApplications: { $sum: { $size: '$applications' } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalJobs,
          activeJobs,
          closedJobs,
          totalApplications,
          applicationsByStatus,
          avgApplicationsPerJob: totalJobs > 0 ? (totalApplications / totalJobs).toFixed(2) : 0
        },
        jobsByCategory,
        jobsByWorkMode,
        companyParticipation,
        monthlyTrends
      }
    });
  })
];

// @desc    Get student analytics
// @route   GET /api/analytics/students
// @access  Private (Admin)
const getStudentAnalytics = [
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { branch, batch } = req.query;

    // Build query filters
    const studentQuery = {};
    if (branch) studentQuery['academicInfo.branch'] = branch;
    if (batch) studentQuery['academicInfo.batch'] = parseInt(batch);

    // Student statistics
    const totalStudents = await Student.countDocuments(studentQuery);
    const activeStudents = await Student.countDocuments({
      ...studentQuery,
      'user': { $in: await User.find({ isActive: true }).distinct('_id') }
    });

    // Students by branch
    const studentsByBranch = await Student.aggregate([
      { $match: batch ? { 'academicInfo.batch': parseInt(batch) } : {} },
      {
        $group: {
          _id: '$academicInfo.branch',
          count: { $sum: 1 },
          avgCGPA: { $avg: '$academicInfo.cgpa' },
          placedCount: {
            $sum: {
              $cond: [{ $eq: ['$placementInfo.placementStatus', 'placed'] }, 1, 0]
            }
          }
        }
      },
      {
        $addFields: {
          placementRate: {
            $multiply: [{ $divide: ['$placedCount', '$count'] }, 100]
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Students by batch
    const studentsByBatch = await Student.aggregate([
      { $match: branch ? { 'academicInfo.branch': branch } : {} },
      {
        $group: {
          _id: '$academicInfo.batch',
          count: { $sum: 1 },
          avgCGPA: { $avg: '$academicInfo.cgpa' },
          placedCount: {
            $sum: {
              $cond: [{ $eq: ['$placementInfo.placementStatus', 'placed'] }, 1, 0]
            }
          }
        }
      },
      {
        $addFields: {
          placementRate: {
            $multiply: [{ $divide: ['$placedCount', '$count'] }, 100]
          }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    // CGPA distribution
    const cgpaDistribution = await Student.aggregate([
      { $match: studentQuery },
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ['$academicInfo.cgpa', 6] }, then: 'Below 6.0' },
                { case: { $lt: ['$academicInfo.cgpa', 7] }, then: '6.0 - 7.0' },
                { case: { $lt: ['$academicInfo.cgpa', 8] }, then: '7.0 - 8.0' },
                { case: { $lt: ['$academicInfo.cgpa', 9] }, then: '8.0 - 9.0' }
              ],
              default: '9.0+'
            }
          },
          count: { $sum: 1 },
          placedCount: {
            $sum: {
              $cond: [{ $eq: ['$placementInfo.placementStatus', 'placed'] }, 1, 0]
            }
          }
        }
      },
      {
        $addFields: {
          placementRate: {
            $multiply: [{ $divide: ['$placedCount', '$count'] }, 100]
          }
        }
      }
    ]);

    // Skills analysis
    const topSkills = await Student.aggregate([
      { $match: studentQuery },
      { $unwind: '$professionalInfo.skills' },
      {
        $group: {
          _id: '$professionalInfo.skills.name',
          count: { $sum: 1 },
          levels: { $push: '$professionalInfo.skills.level' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalStudents,
          activeStudents,
          inactiveStudents: totalStudents - activeStudents
        },
        studentsByBranch,
        studentsByBatch,
        cgpaDistribution,
        topSkills
      }
    });
  })
];

// @desc    Get company analytics
// @route   GET /api/analytics/companies
// @access  Private (Admin)
const getCompanyAnalytics = [
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { industry, size } = req.query;

    // Build query filters
    const companyQuery = {};
    if (industry) companyQuery['companyInfo.industry'] = industry;
    if (size) companyQuery['companyInfo.size'] = size;

    // Company statistics
    const totalCompanies = await Company.countDocuments(companyQuery);
    const verifiedCompanies = await Company.countDocuments({
      ...companyQuery,
      'verificationInfo.isVerified': true
    });
    const activeCompanies = await Company.countDocuments({
      ...companyQuery,
      'user': { $in: await User.find({ isActive: true }).distinct('_id') }
    });

    // Companies by industry
    const companiesByIndustry = await Company.aggregate([
      { $match: size ? { 'companyInfo.size': size } : {} },
      {
        $group: {
          _id: '$companyInfo.industry',
          count: { $sum: 1 },
          verified: {
            $sum: {
              $cond: ['$verificationInfo.isVerified', 1, 0]
            }
          }
        }
      },
      {
        $addFields: {
          verificationRate: {
            $multiply: [{ $divide: ['$verified', '$count'] }, 100]
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Companies by size
    const companiesBySize = await Company.aggregate([
      { $match: industry ? { 'companyInfo.industry': industry } : {} },
      {
        $group: {
          _id: '$companyInfo.size',
          count: { $sum: 1 },
          verified: {
            $sum: {
              $cond: ['$verificationInfo.isVerified', 1, 0]
            }
          }
        }
      },
      {
        $addFields: {
          verificationRate: {
            $multiply: [{ $divide: ['$verified', '$count'] }, 100]
          }
        }
      }
    ]);

    // Company ratings distribution
    const ratingsDistribution = await Company.aggregate([
      { $match: companyQuery },
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ['$statistics.averageRating', 2] }, then: '1-2 Stars' },
                { case: { $lt: ['$statistics.averageRating', 3] }, then: '2-3 Stars' },
                { case: { $lt: ['$statistics.averageRating', 4] }, then: '3-4 Stars' },
                { case: { $lt: ['$statistics.averageRating', 5] }, then: '4-5 Stars' }
              ],
              default: 'No Rating'
            }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalCompanies,
          verifiedCompanies,
          activeCompanies,
          verificationRate: totalCompanies > 0 ? ((verifiedCompanies / totalCompanies) * 100).toFixed(2) : 0
        },
        companiesByIndustry,
        companiesBySize,
        ratingsDistribution
      }
    });
  })
];

// @desc    Get dashboard analytics (role-specific)
// @route   GET /api/analytics/dashboard
// @access  Private
const getDashboardAnalytics = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') {
    // Admin dashboard analytics
    const [
      totalUsers,
      totalStudents,
      totalCompanies,
      totalJobs,
      placedStudents,
      activeJobs
    ] = await Promise.all([
      User.countDocuments(),
      Student.countDocuments(),
      Company.countDocuments(),
      Job.countDocuments(),
      Student.countDocuments({ 'placementInfo.placementStatus': 'placed' }),
      Job.countDocuments({ status: 'active' })
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: { total: totalUsers },
        students: { total: totalStudents, placed: placedStudents },
        companies: { total: totalCompanies },
        jobs: { total: totalJobs, active: activeJobs }
      }
    });
  } else {
    throw new AppError('Access denied', 403);
  }
});

// Routes
router.get('/placements', getPlacementAnalytics);
router.get('/recruitment', getRecruitmentAnalytics);
router.get('/students', getStudentAnalytics);
router.get('/companies', getCompanyAnalytics);
router.get('/dashboard', getDashboardAnalytics);

module.exports = router;