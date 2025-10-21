const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    unique: true,
    uppercase: true
  },
  personalInfo: {
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say']
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      pincode: String
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String
    }
  },
  academicInfo: {
    batch: {
      type: Number,
      required: [true, 'Batch year is required']
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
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
    },
    semester: {
      type: Number,
      min: 1,
      max: 8
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      validate: {
        validator: function(v) {
          return v >= 0 && v <= 10;
        },
        message: 'CGPA must be between 0 and 10'
      }
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100
    },
    backlogs: {
      current: {
        type: Number,
        default: 0,
        min: 0
      },
      history: {
        type: Number,
        default: 0,
        min: 0
      }
    },
    tenthMarks: {
      percentage: Number,
      board: String,
      year: Number
    },
    twelfthMarks: {
      percentage: Number,
      board: String,
      year: Number,
      stream: String
    },
    diplomaMarks: {
      percentage: Number,
      board: String,
      year: Number,
      branch: String
    }
  },
  professionalInfo: {
    resume: {
      public_id: String,
      url: String,
      uploadedAt: Date,
      parsed: {
        skills: [String],
        experience: [String],
        projects: [String],
        certifications: [String]
      }
    },
    skills: [{
      name: {
        type: String,
        required: true
      },
      level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        default: 'beginner'
      },
      category: {
        type: String,
        enum: ['programming', 'framework', 'database', 'tool', 'soft-skill', 'other'],
        default: 'other'
      }
    }],
    projects: [{
      title: {
        type: String,
        required: true
      },
      description: String,
      technologies: [String],
      githubUrl: String,
      liveUrl: String,
      startDate: Date,
      endDate: Date,
      isOngoing: {
        type: Boolean,
        default: false
      }
    }],
    certifications: [{
      name: {
        type: String,
        required: true
      },
      issuer: String,
      issueDate: Date,
      expiryDate: Date,
      credentialId: String,
      credentialUrl: String,
      verified: {
        type: Boolean,
        default: false
      }
    }],
    achievements: [{
      title: String,
      description: String,
      date: Date,
      category: {
        type: String,
        enum: ['academic', 'technical', 'sports', 'cultural', 'social', 'other']
      }
    }],
    socialProfiles: {
      linkedin: String,
      github: String,
      portfolio: String,
      leetcode: String,
      hackerrank: String,
      codechef: String,
      codeforces: String
    },
    internships: [{
      company: String,
      position: String,
      duration: {
        start: Date,
        end: Date
      },
      description: String,
      certificate: {
        public_id: String,
        url: String
      }
    }]
  },
  placementInfo: {
    isEligible: {
      type: Boolean,
      default: true
    },
    placementStatus: {
      type: String,
      enum: ['seeking', 'placed', 'not-seeking', 'higher-studies'],
      default: 'seeking'
    },
    offers: [{
      company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company'
      },
      position: String,
      package: {
        ctc: Number,
        base: Number,
        variable: Number
      },
      offerDate: Date,
      joiningDate: Date,
      status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
      },
      offerLetter: {
        public_id: String,
        url: String
      }
    }],
    preferences: {
      jobTypes: [{
        type: String,
        enum: ['full-time', 'internship', 'part-time', 'contract']
      }],
      locations: [String],
      industries: [String],
      expectedSalary: {
        min: Number,
        max: Number
      },
      noticePeriod: String
    }
  },
  applications: [{
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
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
    rounds: [{
      name: String,
      status: {
        type: String,
        enum: ['pending', 'cleared', 'failed', 'scheduled']
      },
      scheduledAt: Date,
      completedAt: Date,
      feedback: String,
      score: Number
    }],
    notes: String
  }],
  notifications: [{
    type: {
      type: String,
      enum: ['job-alert', 'application-update', 'interview-scheduled', 'placement-drive', 'general']
    },
    title: String,
    message: String,
    isRead: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    data: mongoose.Schema.Types.Mixed
  }],
  settings: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: false
    },
    jobAlerts: {
      type: Boolean,
      default: true
    },
    profileVisibility: {
      type: String,
      enum: ['public', 'companies-only', 'private'],
      default: 'companies-only'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
studentSchema.virtual('fullName').get(function() {
  return this.user?.name;
});

// Virtual for placement eligibility
studentSchema.virtual('isPlacementEligible').get(function() {
  if (!this.placementInfo.isEligible) return false;
  if (this.academicInfo.backlogs.current > 0) return false;
  if (this.academicInfo.cgpa < 6.0) return false;
  return true;
});

// Indexes for performance
studentSchema.index({ studentId: 1 });
studentSchema.index({ 'academicInfo.batch': 1 });
studentSchema.index({ 'academicInfo.branch': 1 });
studentSchema.index({ 'placementInfo.placementStatus': 1 });
studentSchema.index({ 'user': 1 });

// Pre-save middleware
studentSchema.pre('save', function(next) {
  // Auto-calculate percentage from CGPA
  if (this.academicInfo.cgpa && !this.academicInfo.percentage) {
    this.academicInfo.percentage = this.academicInfo.cgpa * 9.5;
  }
  next();
});

module.exports = mongoose.model('Student', studentSchema);