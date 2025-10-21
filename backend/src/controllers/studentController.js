const Student = require('../models/Student');
const User = require('../models/User');
const { parseResume } = require('../utils/resumeParser');
const cloudinary = require('cloudinary').v2;
const AuditLog = require('../models/AuditLog');

// @desc    Get student profile
// @route   GET /api/students/profile
// @access  Private (Student)
exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id })
      .populate('applications.job')
      .populate('offers.company');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update student profile
// @route   PUT /api/students/profile
// @access  Private (Student)
exports.updateProfile = async (req, res) => {
  try {
    let student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    student = await Student.findByIdAndUpdate(
      student._id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    // Recalculate profile completion
    student.calculateProfileCompletion();
    await student.save();

    await AuditLog.create({
      user: req.user.id,
      action: 'profile_updated',
      category: 'student',
      description: 'Student profile updated'
    });

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Upload resume
// @route   POST /api/students/resume
// @access  Private (Student)
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Delete old resume if exists
    if (student.resume?.publicId) {
      await cloudinary.uploader.destroy(student.resume.publicId);
    }

    // Upload to cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'cpms/resumes',
      resource_type: 'auto'
    });

    // Parse resume
    const parsedData = await parseResume(req.file.buffer);

    student.resume = {
      url: result.secure_url,
      publicId: result.public_id,
      uploadedAt: Date.now(),
      parsedData
    };

    // Auto-fill skills if found
    if (parsedData?.skills?.length > 0) {
      parsedData.skills.forEach(skill => {
        if (!student.skills.find(s => s.name.toLowerCase() === skill.toLowerCase())) {
          student.skills.push({ name: skill, level: 'Intermediate' });
        }
      });
    }

    await student.save();

    res.json({
      success: true,
      data: student.resume,
      message: 'Resume uploaded successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add skill
// @route   POST /api/students/skills
// @access  Private (Student)
exports.addSkill = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    student.skills.push(req.body);
    await student.save();

    res.json({
      success: true,
      data: student.skills
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add certification
// @route   POST /api/students/certifications
// @access  Private (Student)
exports.addCertification = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    student.certifications.push(req.body);
    await student.save();

    res.json({
      success: true,
      data: student.certifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add project
// @route   POST /api/students/projects
// @access  Private (Student)
exports.addProject = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    student.projects.push(req.body);
    await student.save();

    res.json({
      success: true,
      data: student.projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get eligible jobs for student
// @route   GET /api/students/eligible-jobs
// @access  Private (Student)
exports.getEligibleJobs = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const Job = require('../models/Job');

    const eligibleJobs = await Job.find({
      status: 'active',
      applicationDeadline: { $gte: new Date() },
      'eligibility.branches': { $in: [student.branch, 'ALL'] },
      'eligibility.minCGPA': { $lte: student.cgpa },
      'eligibility.maxBacklogs': { $gte: student.backlogs.current },
      'eligibility.batches': student.batch
    }).populate('company');

    res.json({
      success: true,
      count: eligibleJobs.length,
      data: eligibleJobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get student dashboard stats
// @route   GET /api/students/dashboard
// @access  Private (Student)
exports.getDashboard = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id })
      .populate('applications.job');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const stats = {
      profileCompletion: student.profileCompletion,
      totalApplications: student.applications.length,
      shortlisted: student.applications.filter(a => a.status === 'shortlisted').length,
      selected: student.applications.filter(a => a.status === 'selected').length,
      rejected: student.applications.filter(a => a.status === 'rejected').length,
      placementStatus: student.placementStatus,
      totalOffers: student.offers.length
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = exports;
