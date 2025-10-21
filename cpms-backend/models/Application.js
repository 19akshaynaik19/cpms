const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Rejected', 'Selected', 'Withdrawn'],
    default: 'Applied'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  resume: {
    url: String,
    fileName: String
  },
  coverLetter: String,
  additionalDocuments: [{
    name: String,
    url: String,
    type: String
  }],
  screening: {
    isEligible: {
      type: Boolean,
      default: true
    },
    eligibilityReasons: [String],
    screeningScore: Number,
    screeningNotes: String,
    screenedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    screenedAt: Date
  },
  rounds: [{
    roundName: {
      type: String,
      required: true
    },
    roundType: {
      type: String,
      enum: ['Aptitude', 'Technical', 'HR', 'Group Discussion', 'Presentation', 'Other']
    },
    status: {
      type: String,
      enum: ['Pending', 'Scheduled', 'Completed', 'Passed', 'Failed', 'Absent']
    },
    scheduledDate: Date,
    completedDate: Date,
    score: Number,
    maxScore: Number,
    feedback: String,
    interviewer: {
      name: String,
      email: String,
      designation: String
    },
    notes: String
  }],
  finalResult: {
    status: {
      type: String,
      enum: ['Selected', 'Rejected', 'Waitlisted', 'Pending']
    },
    package: Number,
    designation: String,
    joiningDate: Date,
    offerLetter: String,
    notes: String,
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    decidedAt: Date
  },
  timeline: [{
    action: String,
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
applicationSchema.index({ student: 1 });
applicationSchema.index({ job: 1 });
applicationSchema.index({ company: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ appliedAt: -1 });
applicationSchema.index({ student: 1, job: 1 }, { unique: true });

// Method to update status
applicationSchema.methods.updateStatus = function(newStatus, performedBy, description) {
  this.status = newStatus;
  this.timeline.push({
    action: 'Status Updated',
    description: description || `Status changed to ${newStatus}`,
    performedBy: performedBy
  });
  return this.save();
};

// Method to add round result
applicationSchema.methods.addRoundResult = function(roundData) {
  this.rounds.push(roundData);
  this.timeline.push({
    action: 'Round Completed',
    description: `${roundData.roundName} - ${roundData.status}`,
    performedBy: roundData.interviewer
  });
  return this.save();
};

module.exports = mongoose.model('Application', applicationSchema);
