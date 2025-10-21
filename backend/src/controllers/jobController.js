const Job = require('../models/Job');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Notification = require('../models/Notification');
const { sendBulkEmail } = require('../utils/emailService');

// @desc    Create new job
// @route   POST /api/jobs
// @access  Private (Company/Admin)
exports.createJob = async (req, res) => {
  try {
    let companyId;

    if (req.user.role === 'company') {
      const company = await Company.findOne({ userId: req.user.id });
      if (!company || !company.isVerified) {
        return res.status(403).json({
          success: false,
          message: 'Company not verified'
        });
      }
      companyId = company._id;
    } else {
      companyId = req.body.company;
    }

    const job = await Job.create({
      ...req.body,
      company: companyId
    });

    // Notify eligible students
    if (req.body.notifyStudents) {
      const eligibleStudents = await Student.find({
        branch: { $in: job.eligibility.branches },
        cgpa: { $gte: job.eligibility.minCGPA },
        'backlogs.current': { $lte: job.eligibility.maxBacklogs },
        batch: { $in: job.eligibility.batches }
      }).populate('userId');

      // Create notifications
      const notifications = eligibleStudents.map(student => ({
        recipient: student.userId._id,
        type: 'job_posted',
        title: 'New Job Posted',
        message: `A new job opportunity for ${job.title} has been posted`,
        link: `/jobs/${job._id}`
      }));

      await Notification.insertMany(notifications);

      // Send emails
      const emails = eligibleStudents.map(s => s.userId.email);
      await sendBulkEmail(
        emails,
        'New Job Opportunity',
        `<h2>New Job Posted: ${job.title}</h2><p>Check your dashboard for details.</p>`
      );
    }

    res.status(201).json({
      success: true,
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
exports.getJobs = async (req, res) => {
  try {
    const { branch, minPackage, jobType, status } = req.query;
    
    let query = {};

    if (branch) query['eligibility.branches'] = branch;
    if (minPackage) query['package.ctc.min'] = { $gte: minPackage };
    if (jobType) query.jobType = jobType;
    if (status) query.status = status;
    else query.status = 'active';

    const jobs = await Job.find(query)
      .populate('company')
      .sort('-createdAt');

    res.json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Apply for job
// @route   POST /api/jobs/:id/apply
// @access  Private (Student)
exports.applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Check eligibility
    if (!job.eligibility.branches.includes(student.branch) && !job.eligibility.branches.includes('ALL')) {
      return res.status(400).json({
        success: false,
        message: 'You are not eligible for this job (branch mismatch)'
      });
    }

    if (student.cgpa < job.eligibility.minCGPA) {
      return res.status(400).json({
        success: false,
        message: `Minimum CGPA required: ${job.eligibility.minCGPA}`
      });
    }

    if (student.backlogs.current > job.eligibility.maxBacklogs) {
      return res.status(400).json({
        success: false,
        message: `Maximum backlogs allowed: ${job.eligibility.maxBacklogs}`
      });
    }

    // Check if already applied
    if (student.applications.find(app => app.job.toString() === job._id.toString())) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Add application
    student.applications.push({
      job: job._id,
      status: 'applied'
    });

    await student.save();

    // Update job applications count
    job.applicationsCount += 1;
    await job.save();

    // Create notification
    await Notification.create({
      recipient: req.user.id,
      type: 'application_status',
      title: 'Application Submitted',
      message: `Your application for ${job.title} has been submitted successfully`,
      link: `/applications`
    });

    res.json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (Company/Admin)
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Company/Admin)
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    await job.remove();

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get job applicants
// @route   GET /api/jobs/:id/applicants
// @access  Private (Company/Admin)
exports.getApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const applicants = await Student.find({
      'applications.job': job._id
    }).select('firstName lastName email branch cgpa resume applications');

    res.json({
      success: true,
      count: applicants.length,
      data: applicants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = exports;
