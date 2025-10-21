const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  
  // Job Details
  jobType: {
    type: String,
    enum: ['Full-Time', 'Internship', 'Part-Time', 'Contract'],
    required: true
  },
  location: {
    type: String,
    required: true
  },
  workMode: {
    type: String,
    enum: ['On-site', 'Remote', 'Hybrid'],
    default: 'On-site'
  },
  
  // Package Details
  package: {
    ctc: {
      min: Number,
      max: Number
    },
    fixedPay: Number,
    variablePay: Number,
    bonus: Number,
    perks: [String]
  },
  
  // Eligibility Criteria
  eligibility: {
    branches: [{
      type: String,
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'OTHER', 'ALL']
    }],
    minCGPA: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    maxBacklogs: {
      type: Number,
      default: 0
    },
    batches: [String],
    requiredSkills: [String],
    tenthMarks: Number,
    twelfthMarks: Number
  },
  
  // Selection Process
  selectionProcess: [{
    roundName: String,
    type: {
      type: String,
      enum: ['Aptitude', 'Technical', 'Coding', 'Group Discussion', 'HR', 'Other']
    },
    description: String,
    duration: String,
    order: Number
  }],
  
  // Application Details
  applicationDeadline: {
    type: Date,
    required: true
  },
  openings: {
    type: Number,
    required: true
  },
  applicationsCount: {
    type: Number,
    default: 0
  },
  
  // Job Status
  status: {
    type: String,
    enum: ['draft', 'active', 'closed', 'cancelled'],
    default: 'active'
  },
  
  // Target Students
  notifyStudents: {
    type: Boolean,
    default: true
  },
  
  // Additional Info
  benefits: [String],
  responsibilities: [String],
  requirements: [String],
  preferredSkills: [String],
  
  // Shortlisted Students
  shortlistedStudents: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    shortlistedAt: Date,
    round: String
  }],
  
  // Selected Students
  selectedStudents: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    selectedAt: Date,
    package: Number
  }]
}, {
  timestamps: true
});

// Index for searching
jobSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Job', jobSchema);
