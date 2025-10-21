const express = require('express');
const Job = require('../models/Job');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Get application details
// @route   GET /api/applications/:id
// @access  Private
const getApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (req.user.role === 'student') {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    const application = student.applications.id(id);
    if (!application) {
      throw new AppError('Application not found', 404);
    }

    await Student.populate(application, {
      path: 'job',
      select: 'title company status compensation selectionProcess',
      populate: {
        path: 'company',
        select: 'companyInfo.name companyInfo.logo'
      }
    });

    res.status(200).json({
      success: true,
      data: application
    });
  } else if (req.user.role === 'company') {
    // Company viewing application
    const job = await Job.findOne({ 
      'applications._id': id,
      company: req.user.companyId // Assuming company ID is stored in user
    });

    if (!job) {
      throw new AppError('Application not found', 404);
    }

    const application = job.applications.id(id);
    
    await Job.populate(application, {
      path: 'student',
      select: 'user studentId academicInfo professionalInfo',
      populate: {
        path: 'user',
        select: 'name email phone avatar'
      }
    });

    res.status(200).json({
      success: true,
      data: {
        ...application.toObject(),
        jobTitle: job.title
      }
    });
  } else {
    throw new AppError('Access denied', 403);
  }
});

// @desc    Update application status (Company only)
// @route   PUT /api/applications/:id/status
// @access  Private (Company)
const updateApplicationStatus = [
  authorize('company'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, feedback, roundData, interviewDetails } = req.body;

    const job = await Job.findOne({ 
      'applications._id': id,
      company: req.user.companyId
    });

    if (!job) {
      throw new AppError('Application not found', 404);
    }

    const application = job.applications.id(id);
    application.status = status;

    if (feedback) {
      application.notes = feedback;
    }

    if (roundData) {
      application.rounds.push({
        roundNumber: application.rounds.length + 1,
        ...roundData
      });
    }

    if (interviewDetails) {
      application.rounds.push({
        roundNumber: application.rounds.length + 1,
        roundName: 'Interview',
        status: 'scheduled',
        scheduledAt: new Date(interviewDetails.scheduledAt),
        ...interviewDetails
      });
    }

    await job.save();

    // Update student's application
    const student = await Student.findById(application.student);
    if (student) {
      const studentApp = student.applications.find(
        app => app.job.toString() === job._id.toString()
      );
      if (studentApp) {
        studentApp.status = status;
        if (roundData) {
          studentApp.rounds.push({
            roundNumber: studentApp.rounds.length + 1,
            ...roundData
          });
        }
        await student.save();
      }

      // Send real-time notification
      req.io.to(`user_${student.user}`).emit('application_update', {
        applicationId: id,
        jobId: job._id,
        jobTitle: job.title,
        status,
        feedback,
        roundData,
        interviewDetails
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: {
        applicationId: id,
        status,
        feedback
      }
    });
  })
];

// @desc    Schedule interview
// @route   POST /api/applications/:id/schedule-interview
// @access  Private (Company)
const scheduleInterview = [
  authorize('company'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { 
      interviewDate, 
      interviewTime, 
      interviewMode, 
      venue, 
      meetingLink, 
      interviewer,
      instructions,
      roundName = 'Interview'
    } = req.body;

    const job = await Job.findOne({ 
      'applications._id': id,
      company: req.user.companyId
    });

    if (!job) {
      throw new AppError('Application not found', 404);
    }

    const application = job.applications.id(id);
    
    if (!['applied', 'shortlisted'].includes(application.status)) {
      throw new AppError('Cannot schedule interview for this application status', 400);
    }

    // Update application status and add round
    application.status = 'interview-scheduled';
    application.rounds.push({
      roundNumber: application.rounds.length + 1,
      roundName,
      status: 'scheduled',
      scheduledAt: new Date(`${interviewDate} ${interviewTime}`),
      interviewer,
      feedback: instructions
    });

    await job.save();

    // Update student application
    const student = await Student.findById(application.student).populate('user');
    if (student) {
      const studentApp = student.applications.find(
        app => app.job.toString() === job._id.toString()
      );
      if (studentApp) {
        studentApp.status = 'interview-scheduled';
        studentApp.rounds.push({
          roundNumber: studentApp.rounds.length + 1,
          roundName,
          status: 'scheduled',
          scheduledAt: new Date(`${interviewDate} ${interviewTime}`),
          interviewer,
          feedback: instructions
        });
        await student.save();
      }

      // Send email notification
      try {
        await sendEmail({
          to: student.user.email,
          template: 'interview-scheduled',
          data: {
            name: student.user.name,
            jobTitle: job.title,
            companyName: job.company.companyInfo.name,
            interviewDate,
            interviewTime,
            interviewMode,
            venue,
            meetingLink,
            instructions,
            dashboardUrl: `${process.env.FRONTEND_URL}/student/dashboard`
          }
        });
      } catch (error) {
        console.error('Interview notification email failed:', error);
      }

      // Send real-time notification
      req.io.to(`user_${student.user._id}`).emit('interview_scheduled', {
        applicationId: id,
        jobId: job._id,
        jobTitle: job.title,
        interviewDate,
        interviewTime,
        interviewMode,
        venue,
        meetingLink,
        instructions
      });
    }

    res.status(200).json({
      success: true,
      message: 'Interview scheduled successfully',
      data: {
        applicationId: id,
        interviewDate,
        interviewTime,
        interviewMode
      }
    });
  })
];

// @desc    Submit interview feedback
// @route   POST /api/applications/:id/interview-feedback
// @access  Private (Company)
const submitInterviewFeedback = [
  authorize('company'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { 
      roundNumber,
      status, // 'cleared', 'failed', 'pending'
      score,
      maxScore,
      feedback,
      nextRound
    } = req.body;

    const job = await Job.findOne({ 
      'applications._id': id,
      company: req.user.companyId
    });

    if (!job) {
      throw new AppError('Application not found', 404);
    }

    const application = job.applications.id(id);
    const round = application.rounds.find(r => r.roundNumber === roundNumber);
    
    if (!round) {
      throw new AppError('Interview round not found', 404);
    }

    // Update round details
    round.status = status === 'cleared' ? 'cleared' : 'failed';
    round.completedAt = new Date();
    round.score = score;
    round.maxScore = maxScore;
    round.feedback = feedback;

    // Update application status based on round result
    if (status === 'cleared' && nextRound) {
      application.status = 'interviewed';
      application.currentRound = roundNumber + 1;
    } else if (status === 'cleared' && !nextRound) {
      application.status = 'selected';
      application.finalResult = {
        selected: true,
        package: req.body.package || {}
      };
    } else {
      application.status = 'rejected';
      application.finalResult = {
        selected: false
      };
    }

    await job.save();

    // Update student application
    const student = await Student.findById(application.student);
    if (student) {
      const studentApp = student.applications.find(
        app => app.job.toString() === job._id.toString()
      );
      if (studentApp) {
        const studentRound = studentApp.rounds.find(r => r.roundNumber === roundNumber);
        if (studentRound) {
          studentRound.status = round.status;
          studentRound.completedAt = round.completedAt;
          studentRound.score = round.score;
          studentRound.maxScore = round.maxScore;
          studentRound.feedback = round.feedback;
        }
        studentApp.status = application.status;
        studentApp.currentRound = application.currentRound;
        studentApp.finalResult = application.finalResult;
        await student.save();
      }

      // Send notification
      req.io.to(`user_${student.user}`).emit('interview_feedback', {
        applicationId: id,
        jobId: job._id,
        jobTitle: job.title,
        roundNumber,
        status,
        score,
        feedback,
        nextRound
      });
    }

    res.status(200).json({
      success: true,
      message: 'Interview feedback submitted successfully',
      data: {
        applicationId: id,
        roundNumber,
        status,
        score,
        feedback
      }
    });
  })
];

// @desc    Get application statistics
// @route   GET /api/applications/stats
// @access  Private
const getApplicationStats = asyncHandler(async (req, res) => {
  if (req.user.role === 'student') {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    const stats = {
      total: student.applications.length,
      byStatus: {}
    };

    student.applications.forEach(app => {
      stats.byStatus[app.status] = (stats.byStatus[app.status] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      data: stats
    });
  } else if (req.user.role === 'company') {
    const jobs = await Job.find({ company: req.user.companyId });
    
    let totalApplications = 0;
    const byStatus = {};
    const byJob = {};

    jobs.forEach(job => {
      totalApplications += job.applications.length;
      byJob[job.title] = job.applications.length;
      
      job.applications.forEach(app => {
        byStatus[app.status] = (byStatus[app.status] || 0) + 1;
      });
    });

    res.status(200).json({
      success: true,
      data: {
        total: totalApplications,
        byStatus,
        byJob
      }
    });
  } else {
    throw new AppError('Access denied', 403);
  }
});

// Routes
router.get('/:id', getApplication);
router.put('/:id/status', updateApplicationStatus);
router.post('/:id/schedule-interview', scheduleInterview);
router.post('/:id/interview-feedback', submitInterviewFeedback);
router.get('/stats', getApplicationStats);

module.exports = router;