const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const User = require('../models/User');
const Analytics = require('../models/Analytics');
const PDFDocument = require('pdfkit');
const fs = require('fs');

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('userId', 'email isActive')
      .sort('-createdAt');

    res.json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all companies
// @route   GET /api/admin/companies
// @access  Private (Admin)
exports.getAllCompanies = async (req, res) => {
  try {
    const companies = await Company.find()
      .populate('userId', 'email isActive')
      .sort('-createdAt');

    res.json({
      success: true,
      count: companies.length,
      data: companies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Verify company
// @route   PUT /api/admin/companies/:id/verify
// @access  Private (Admin)
exports.verifyCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    company.isVerified = true;
    company.verifiedBy = req.user.id;
    company.verifiedAt = Date.now();
    await company.save();

    // Send notification to company
    const Notification = require('../models/Notification');
    await Notification.create({
      recipient: company.userId,
      type: 'announcement',
      title: 'Company Verified',
      message: 'Your company has been verified. You can now post jobs.'
    });

    res.json({
      success: true,
      data: company
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get placement statistics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getAnalytics = async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear().toString();

    // Get or create analytics
    let analytics = await Analytics.findOne({ academicYear: currentYear });

    if (!analytics) {
      // Calculate analytics
      const students = await Student.find({ batch: currentYear });
      const totalStudents = students.length;
      const placedStudents = students.filter(s => s.placementStatus === 'placed').length;
      const unplacedStudents = students.filter(s => s.placementStatus === 'unplaced').length;
      const higherStudies = students.filter(s => s.placementStatus === 'higher_studies').length;
      const notInterested = students.filter(s => s.placementStatus === 'not_interested').length;

      // Calculate package statistics
      const placedStudentsData = students.filter(s => s.offers.length > 0);
      const packages = placedStudentsData.map(s => 
        Math.max(...s.offers.map(o => o.package || 0))
      );

      const highest = packages.length > 0 ? Math.max(...packages) : 0;
      const lowest = packages.length > 0 ? Math.min(...packages) : 0;
      const average = packages.length > 0 
        ? packages.reduce((a, b) => a + b, 0) / packages.length 
        : 0;
      const median = packages.length > 0
        ? packages.sort((a, b) => a - b)[Math.floor(packages.length / 2)]
        : 0;

      // Branch-wise statistics
      const branches = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
      const branchWise = branches.map(branch => {
        const branchStudents = students.filter(s => s.branch === branch);
        const branchPlaced = branchStudents.filter(s => s.placementStatus === 'placed').length;
        const branchPackages = branchStudents
          .filter(s => s.offers.length > 0)
          .map(s => Math.max(...s.offers.map(o => o.package || 0)));

        return {
          branch,
          totalStudents: branchStudents.length,
          placed: branchPlaced,
          placementPercentage: branchStudents.length > 0 
            ? (branchPlaced / branchStudents.length * 100).toFixed(2)
            : 0,
          averagePackage: branchPackages.length > 0
            ? (branchPackages.reduce((a, b) => a + b, 0) / branchPackages.length).toFixed(2)
            : 0,
          highestPackage: branchPackages.length > 0 ? Math.max(...branchPackages) : 0
        };
      });

      analytics = await Analytics.create({
        academicYear: currentYear,
        totalStudents,
        placedStudents,
        unplacedStudents,
        higherStudies,
        notInterested,
        placementPercentage: totalStudents > 0 
          ? (placedStudents / totalStudents * 100).toFixed(2)
          : 0,
        packages: {
          highest,
          lowest,
          average: average.toFixed(2),
          median
        },
        branchWise
      });
    }

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate placement report
// @route   GET /api/admin/reports/placement
// @access  Private (Admin)
exports.generatePlacementReport = async (req, res) => {
  try {
    const { year, format } = req.query;
    const currentYear = year || new Date().getFullYear().toString();

    const students = await Student.find({ batch: currentYear })
      .populate('offers.company');

    if (format === 'pdf') {
      const doc = new PDFDocument();
      const filename = `placement_report_${currentYear}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);

      doc.pipe(res);

      doc.fontSize(20).text('Placement Report', { align: 'center' });
      doc.fontSize(12).text(`Academic Year: ${currentYear}`, { align: 'center' });
      doc.moveDown();

      doc.fontSize(14).text(`Total Students: ${students.length}`);
      doc.text(`Placed: ${students.filter(s => s.placementStatus === 'placed').length}`);
      doc.moveDown();

      students.forEach((student, index) => {
        doc.fontSize(10).text(`${index + 1}. ${student.firstName} ${student.lastName}`);
        doc.text(`   Branch: ${student.branch}, CGPA: ${student.cgpa}`);
        doc.text(`   Status: ${student.placementStatus}`);
        if (student.offers.length > 0) {
          doc.text(`   Offers: ${student.offers.length}`);
        }
        doc.moveDown(0.5);
      });

      doc.end();
    } else {
      // CSV format
      const csvData = students.map(s => ({
        Name: `${s.firstName} ${s.lastName}`,
        EnrollmentNumber: s.enrollmentNumber,
        Branch: s.branch,
        CGPA: s.cgpa,
        Status: s.placementStatus,
        Offers: s.offers.length,
        HighestPackage: s.offers.length > 0 
          ? Math.max(...s.offers.map(o => o.package || 0))
          : 0
      }));

      res.json({
        success: true,
        data: csvData
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete associated profile
    if (user.role === 'student') {
      await Student.findOneAndDelete({ userId: user._id });
    } else if (user.role === 'company') {
      await Company.findOneAndDelete({ userId: user._id });
    }

    await user.remove();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Broadcast notification
// @route   POST /api/admin/broadcast
// @access  Private (Admin)
exports.broadcastNotification = async (req, res) => {
  try {
    const { title, message, recipients, type } = req.body;

    let users = [];
    
    if (recipients === 'all') {
      users = await User.find({ isActive: true });
    } else if (recipients === 'students') {
      users = await User.find({ role: 'student', isActive: true });
    } else if (recipients === 'companies') {
      users = await User.find({ role: 'company', isActive: true });
    } else if (Array.isArray(recipients)) {
      users = await User.find({ _id: { $in: recipients } });
    }

    const Notification = require('../models/Notification');
    const notifications = users.map(user => ({
      recipient: user._id,
      type: type || 'announcement',
      title,
      message
    }));

    await Notification.insertMany(notifications);

    // Send emails
    const { sendBulkEmail } = require('../utils/emailService');
    await sendBulkEmail(
      users.map(u => u.email),
      title,
      `<h2>${title}</h2><p>${message}</p>`
    );

    res.json({
      success: true,
      message: `Notification sent to ${users.length} users`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = exports;
