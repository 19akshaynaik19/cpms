const express = require('express');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const router = express.Router();

// @desc    Get all jobs (public)
// @route   GET /api/jobs
// @access  Public
const getJobs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    jobType,
    workMode,
    location,
    company,
    minPackage,
    maxPackage,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build query
  const query = { status: 'active' };

  if (category) query.category = category;
  if (jobType) query.jobType = jobType;
  if (workMode) query.workMode = workMode;
  if (location) query['location.city'] = new RegExp(location, 'i');
  if (company) query.company = company;
  if (minPackage) query['compensation.ctc.min'] = { $gte: parseInt(minPackage) };
  if (maxPackage) query['compensation.ctc.max'] = { $lte: parseInt(maxPackage) };
  if (search) {
    query.$text = { $search: search };
  }

  // Sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const jobs = await Job.find(query)
    .populate('company', 'companyInfo.name companyInfo.logo companyInfo.industry verificationInfo.isVerified')
    .sort(sortOptions)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-applications');

  const total = await Job.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      jobs,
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

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('company', 'companyInfo contactInfo verificationInfo ratings statistics')
    .populate('driveDetails.coordinator', 'name email phone');

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  // Increment view count
  job.views += 1;
  await job.save();

  // Check if user is logged in and get application status
  let applicationStatus = null;
  if (req.user && req.user.role === 'student') {
    const student = await Student.findOne({ user: req.user._id });
    if (student) {
      const application = student.applications.find(
        app => app.job.toString() === job._id.toString()
      );
      if (application) {
        applicationStatus = application.status;
      }
    }
  }

  res.status(200).json({
    success: true,
    data: {
      job,
      applicationStatus
    }
  });
});

// @desc    Get job categories
// @route   GET /api/jobs/categories
// @access  Public
const getJobCategories = asyncHandler(async (req, res) => {
  const categories = await Job.distinct('category', { status: 'active' });
  
  res.status(200).json({
    success: true,
    data: categories
  });
});

// @desc    Get job statistics
// @route   GET /api/jobs/stats
// @access  Public
const getJobStats = asyncHandler(async (req, res) => {
  const stats = await Job.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: null,
        totalJobs: { $sum: 1 },
        avgPackage: { $avg: '$compensation.ctc.min' },
        maxPackage: { $max: '$compensation.ctc.max' },
        minPackage: { $min: '$compensation.ctc.min' }
      }
    }
  ]);

  const categoryStats = await Job.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);

  const jobTypeStats = await Job.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: '$jobType',
        count: { $sum: 1 }
      }
    }
  ]);

  const workModeStats = await Job.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: '$workMode',
        count: { $sum: 1 }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      overview: stats[0] || {
        totalJobs: 0,
        avgPackage: 0,
        maxPackage: 0,
        minPackage: 0
      },
      categoryStats,
      jobTypeStats,
      workModeStats
    }
  });
});

// @desc    Search jobs with advanced filters
// @route   POST /api/jobs/search
// @access  Public
const searchJobs = asyncHandler(async (req, res) => {
  const {
    keywords,
    categories,
    jobTypes,
    workModes,
    locations,
    packageRange,
    companies,
    eligibilityCriteria,
    page = 1,
    limit = 10,
    sortBy = 'relevance'
  } = req.body;

  let query = { status: 'active' };

  // Text search
  if (keywords && keywords.length > 0) {
    query.$text = { $search: keywords.join(' ') };
  }

  // Category filter
  if (categories && categories.length > 0) {
    query.category = { $in: categories };
  }

  // Job type filter
  if (jobTypes && jobTypes.length > 0) {
    query.jobType = { $in: jobTypes };
  }

  // Work mode filter
  if (workModes && workModes.length > 0) {
    query.workMode = { $in: workModes };
  }

  // Location filter
  if (locations && locations.length > 0) {
    query.$or = locations.map(location => ({
      $or: [
        { 'location.city': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') },
        { 'location.country': new RegExp(location, 'i') }
      ]
    }));
  }

  // Package range filter
  if (packageRange) {
    if (packageRange.min) {
      query['compensation.ctc.min'] = { $gte: packageRange.min };
    }
    if (packageRange.max) {
      query['compensation.ctc.max'] = { $lte: packageRange.max };
    }
  }

  // Company filter
  if (companies && companies.length > 0) {
    query.company = { $in: companies };
  }

  // Eligibility criteria filter
  if (eligibilityCriteria) {
    if (eligibilityCriteria.branches && eligibilityCriteria.branches.length > 0) {
      query['eligibilityCriteria.branches'] = { $in: eligibilityCriteria.branches };
    }
    if (eligibilityCriteria.batches && eligibilityCriteria.batches.length > 0) {
      query['eligibilityCriteria.batches'] = { $in: eligibilityCriteria.batches };
    }
    if (eligibilityCriteria.minCGPA) {
      query['eligibilityCriteria.minimumCGPA'] = { $lte: eligibilityCriteria.minCGPA };
    }
  }

  // Sort options
  let sortOptions = {};
  switch (sortBy) {
    case 'relevance':
      if (keywords && keywords.length > 0) {
        sortOptions = { score: { $meta: 'textScore' } };
      } else {
        sortOptions = { createdAt: -1 };
      }
      break;
    case 'newest':
      sortOptions = { createdAt: -1 };
      break;
    case 'oldest':
      sortOptions = { createdAt: 1 };
      break;
    case 'package_high':
      sortOptions = { 'compensation.ctc.max': -1 };
      break;
    case 'package_low':
      sortOptions = { 'compensation.ctc.min': 1 };
      break;
    case 'deadline':
      sortOptions = { 'applicationDetails.applicationDeadline': 1 };
      break;
    default:
      sortOptions = { createdAt: -1 };
  }

  const jobs = await Job.find(query)
    .populate('company', 'companyInfo.name companyInfo.logo companyInfo.industry verificationInfo.isVerified')
    .sort(sortOptions)
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-applications');

  const total = await Job.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      jobs,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      },
      searchCriteria: req.body
    }
  });
});

// @desc    Get recommended jobs for student
// @route   GET /api/jobs/recommendations
// @access  Private (Student)
const getRecommendedJobs = [
  protect,
  authorize('student'),
  asyncHandler(async (req, res) => {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    const { limit = 10 } = req.query;

    // Build recommendation query based on student profile
    const query = {
      status: 'active',
      'eligibilityCriteria.branches': student.academicInfo.branch,
      'eligibilityCriteria.batches': student.academicInfo.batch,
      'eligibilityCriteria.minimumCGPA': { $lte: student.academicInfo.cgpa },
      'eligibilityCriteria.maximumBacklogs.current': { $gte: student.academicInfo.backlogs.current }
    };

    // Exclude already applied jobs
    const appliedJobIds = student.applications.map(app => app.job);
    query._id = { $nin: appliedJobIds };

    // Get student skills for matching
    const studentSkills = student.professionalInfo.skills.map(skill => skill.name.toLowerCase());

    let jobs = await Job.find(query)
      .populate('company', 'companyInfo.name companyInfo.logo companyInfo.industry verificationInfo.isVerified')
      .select('-applications')
      .limit(limit * 2); // Get more jobs for scoring

    // Score jobs based on skill match and preferences
    const scoredJobs = jobs.map(job => {
      let score = 0;

      // Skill matching score
      if (job.requirements.skillsRequired && job.requirements.skillsRequired.length > 0) {
        const jobSkills = job.requirements.skillsRequired.map(skill => skill.skill.toLowerCase());
        const matchingSkills = studentSkills.filter(skill => 
          jobSkills.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
        );
        score += (matchingSkills.length / jobSkills.length) * 50;
      }

      // Preference matching
      if (student.placementInfo.preferences) {
        const prefs = student.placementInfo.preferences;
        
        // Job type preference
        if (prefs.jobTypes && prefs.jobTypes.includes(job.jobType)) {
          score += 20;
        }

        // Location preference
        if (prefs.locations && prefs.locations.some(loc => 
          job.location.city.toLowerCase().includes(loc.toLowerCase())
        )) {
          score += 15;
        }

        // Package preference
        if (prefs.expectedSalary && job.compensation.ctc.min >= prefs.expectedSalary.min) {
          score += 15;
        }
      }

      // Company verification bonus
      if (job.company.verificationInfo.isVerified) {
        score += 10;
      }

      // Recent posting bonus
      const daysSincePosted = (new Date() - new Date(job.createdAt)) / (1000 * 60 * 60 * 24);
      if (daysSincePosted <= 7) {
        score += 5;
      }

      return { ...job.toObject(), recommendationScore: score };
    });

    // Sort by score and limit results
    const recommendedJobs = scoredJobs
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit);

    res.status(200).json({
      success: true,
      data: {
        jobs: recommendedJobs,
        total: recommendedJobs.length,
        message: recommendedJobs.length > 0 
          ? 'Jobs recommended based on your profile and preferences'
          : 'No matching jobs found. Consider updating your profile or preferences.'
      }
    });
  })
];

// Routes
router.get('/', getJobs);
router.get('/categories', getJobCategories);
router.get('/stats', getJobStats);
router.post('/search', searchJobs);
router.get('/recommendations', ...getRecommendedJobs);
router.get('/:id', getJobById);

module.exports = router;