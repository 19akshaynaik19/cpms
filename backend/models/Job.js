const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Company is required']
  },
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [200, 'Job title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [5000, 'Job description cannot exceed 5000 characters']
  },
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'internship', 'contract', 'temporary'],
    required: [true, 'Job type is required']
  },
  category: {
    type: String,
    enum: [
      'Software Development',
      'Data Science',
      'Machine Learning',
      'Cybersecurity',
      'Cloud Computing',
      'Mobile Development',
      'Web Development',
      'DevOps',
      'Quality Assurance',
      'Product Management',
      'UI/UX Design',
      'Business Analyst',
      'Consulting',
      'Sales',
      'Marketing',
      'Finance',
      'Operations',
      'Human Resources',
      'Other'
    ],
    required: [true, 'Job category is required']
  },
  workMode: {
    type: String,
    enum: ['on-site', 'remote', 'hybrid'],
    required: [true, 'Work mode is required']
  },
  location: {
    city: String,
    state: String,
    country: String,
    isRemote: {
      type: Boolean,
      default: false
    }
  },
  compensation: {
    ctc: {
      min: {
        type: Number,
        required: [true, 'Minimum CTC is required']
      },
      max: Number
    },
    baseSalary: {
      min: Number,
      max: Number
    },
    variablePay: {
      min: Number,
      max: Number
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR', 'GBP']
    },
    benefits: [String],
    bondPeriod: {
      duration: Number, // in months
      amount: Number // bond amount if applicable
    }
  },
  eligibilityCriteria: {
    branches: [{
      type: String,
      enum: [
        'Computer Science Engineering',
        'Information Technology',
        'Electronics and Communication Engineering',
        'Electrical Engineering',
        'Mechanical Engineering',
        'Civil Engineering',
        'Chemical Engineering',
        'Biotechnology',
        'Aerospace Engineering',
        'Other'
      ]
    }],
    batches: [Number],
    minimumCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: 6.0
    },
    maximumBacklogs: {
      current: {
        type: Number,
        default: 0
      },
      history: {
        type: Number,
        default: 2
      }
    },
    tenthPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    twelfthPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    diplomaPercentage: {
      type: Number,
      min: 0,
      max: 100
    },
    gapYears: {
      allowed: {
        type: Boolean,
        default: true
      },
      maximum: {
        type: Number,
        default: 2
      }
    }
  },
  requirements: {
    skillsRequired: [{
      skill: String,
      level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        default: 'beginner'
      },
      mandatory: {
        type: Boolean,
        default: false
      }
    }],
    experience: {
      required: {
        type: Boolean,
        default: false
      },
      minimum: Number, // in years
      maximum: Number,
      type: [String] // internship, project, work
    },
    certifications: [String],
    languages: [{
      language: String,
      proficiency: {
        type: String,
        enum: ['basic', 'conversational', 'fluent', 'native']
      }
    }]
  },
  selectionProcess: {
    rounds: [{
      name: {
        type: String,
        required: true
      },
      type: {
        type: String,
        enum: ['online-test', 'coding-test', 'aptitude-test', 'technical-interview', 'hr-interview', 'group-discussion', 'presentation', 'case-study', 'other'],
        required: true
      },
      description: String,
      duration: Number, // in minutes
      isEliminatory: {
        type: Boolean,
        default: true
      },
      order: {
        type: Number,
        required: true
      }
    }],
    totalRounds: {
      type: Number,
      default: 1
    },
    estimatedDuration: String, // e.g., "2-3 weeks"
  },
  applicationDetails: {
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required']
    },
    startDate: Date,
    expectedJoiningDate: Date,
    applicationMethod: {
      type: String,
      enum: ['through-portal', 'email', 'external-link'],
      default: 'through-portal'
    },
    externalApplicationUrl: String,
    applicationInstructions: String,
    documentsRequired: [{
      type: String,
      enum: ['resume', 'cover-letter', 'transcript', 'certificates', 'portfolio', 'other']
    }]
  },
  driveDetails: {
    isDriveScheduled: {
      type: Boolean,
      default: false
    },
    driveDate: Date,
    driveTime: String,
    venue: {
      type: String,
      enum: ['on-campus', 'off-campus', 'online', 'hybrid']
    },
    location: String,
    meetingLink: String,
    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    maxApplications: Number,
    registrationRequired: {
      type: Boolean,
      default: true
    }
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'closed', 'cancelled'],
    default: 'draft'
  },
  applications: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interview-scheduled', 'interviewed', 'selected', 'rejected', 'withdrawn'],
      default: 'applied'
    },
    currentRound: {
      type: Number,
      default: 1
    },
    rounds: [{
      roundNumber: Number,
      roundName: String,
      status: {
        type: String,
        enum: ['pending', 'scheduled', 'completed', 'cleared', 'failed', 'no-show']
      },
      scheduledAt: Date,
      completedAt: Date,
      score: Number,
      maxScore: Number,
      feedback: String,
      interviewer: String
    }],
    documents: [{
      type: String,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }],
    notes: String,
    finalResult: {
      selected: Boolean,
      package: {
        ctc: Number,
        base: Number,
        variable: Number
      },
      joiningDate: Date,
      location: String
    }
  }],
  statistics: {
    totalApplications: {
      type: Number,
      default: 0
    },
    shortlistedCount: {
      type: Number,
      default: 0
    },
    selectedCount: {
      type: Number,
      default: 0
    },
    rejectedCount: {
      type: Number,
      default: 0
    },
    averageScore: {
      type: Number,
      default: 0
    },
    applicationsByBranch: [{
      branch: String,
      count: Number
    }],
    applicationsByBatch: [{
      batch: Number,
      count: Number
    }]
  },
  tags: [String],
  isUrgent: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for application rate
jobSchema.virtual('applicationRate').get(function() {
  return this.views > 0 ? ((this.statistics.totalApplications / this.views) * 100).toFixed(2) : 0;
});

// Virtual for selection rate
jobSchema.virtual('selectionRate').get(function() {
  return this.statistics.totalApplications > 0 ? 
    ((this.statistics.selectedCount / this.statistics.totalApplications) * 100).toFixed(2) : 0;
});

// Virtual for days remaining
jobSchema.virtual('daysRemaining').get(function() {
  if (!this.applicationDetails.applicationDeadline) return null;
  const now = new Date();
  const deadline = new Date(this.applicationDetails.applicationDeadline);
  const diffTime = deadline - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
});

// Indexes for performance
jobSchema.index({ company: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ 'eligibilityCriteria.branches': 1 });
jobSchema.index({ 'eligibilityCriteria.batches': 1 });
jobSchema.index({ 'applicationDetails.applicationDeadline': 1 });
jobSchema.index({ createdAt: -1 });
jobSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Pre-save middleware to update statistics
jobSchema.pre('save', function(next) {
  if (this.isModified('applications')) {
    this.statistics.totalApplications = this.applications.length;
    this.statistics.shortlistedCount = this.applications.filter(app => 
      ['shortlisted', 'interview-scheduled', 'interviewed', 'selected'].includes(app.status)
    ).length;
    this.statistics.selectedCount = this.applications.filter(app => app.status === 'selected').length;
    this.statistics.rejectedCount = this.applications.filter(app => app.status === 'rejected').length;
    
    // Update applications by branch and batch
    const branchCounts = {};
    const batchCounts = {};
    
    this.applications.forEach(app => {
      // This would need to be populated with student data
      // For now, we'll handle this in the application logic
    });
  }
  next();
});

// Method to check if student is eligible
jobSchema.methods.isStudentEligible = function(student) {
  const criteria = this.eligibilityCriteria;
  
  // Check branch eligibility
  if (criteria.branches.length > 0 && !criteria.branches.includes(student.academicInfo.branch)) {
    return { eligible: false, reason: 'Branch not eligible' };
  }
  
  // Check batch eligibility
  if (criteria.batches.length > 0 && !criteria.batches.includes(student.academicInfo.batch)) {
    return { eligible: false, reason: 'Batch not eligible' };
  }
  
  // Check CGPA
  if (student.academicInfo.cgpa < criteria.minimumCGPA) {
    return { eligible: false, reason: 'CGPA below minimum requirement' };
  }
  
  // Check backlogs
  if (student.academicInfo.backlogs.current > criteria.maximumBacklogs.current) {
    return { eligible: false, reason: 'Current backlogs exceed limit' };
  }
  
  if (student.academicInfo.backlogs.history > criteria.maximumBacklogs.history) {
    return { eligible: false, reason: 'Backlog history exceeds limit' };
  }
  
  // Check 10th percentage
  if (criteria.tenthPercentage && student.academicInfo.tenthMarks.percentage < criteria.tenthPercentage) {
    return { eligible: false, reason: '10th percentage below requirement' };
  }
  
  // Check 12th percentage
  if (criteria.twelfthPercentage && student.academicInfo.twelfthMarks.percentage < criteria.twelfthPercentage) {
    return { eligible: false, reason: '12th percentage below requirement' };
  }
  
  return { eligible: true };
};

// Method to add application
jobSchema.methods.addApplication = function(studentId, applicationData = {}) {
  // Check if student has already applied
  const existingApplication = this.applications.find(app => 
    app.student.toString() === studentId.toString()
  );
  
  if (existingApplication) {
    throw new Error('Student has already applied for this job');
  }
  
  this.applications.push({
    student: studentId,
    ...applicationData
  });
  
  return this.save();
};

module.exports = mongoose.model('Job', jobSchema);