const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  personalInfo: {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    dateOfBirth: {
      type: Date
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say']
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: {
        type: String,
        default: 'India'
      }
    },
    linkedinProfile: String,
    githubProfile: String,
    portfolio: String
  },
  academicInfo: {
    enrollmentNumber: {
      type: String,
      required: true,
      unique: true
    },
    rollNumber: {
      type: String,
      required: true
    },
    branch: {
      type: String,
      required: true,
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AE', 'Other']
    },
    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 8
    },
    batch: {
      type: String,
      required: true
    },
    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    backlogs: {
      type: Number,
      default: 0,
      min: 0
    },
    activeBacklogs: {
      type: Number,
      default: 0,
      min: 0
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
    }
  },
  skills: {
    technical: [{
      name: String,
      level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert']
      }
    }],
    soft: [String],
    languages: [{
      name: String,
      proficiency: {
        type: String,
        enum: ['Basic', 'Conversational', 'Fluent', 'Native']
      }
    }]
  },
  projects: [{
    title: {
      type: String,
      required: true
    },
    description: String,
    technologies: [String],
    githubLink: String,
    liveLink: String,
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
    credentialUrl: String
  }],
  achievements: [{
    title: String,
    description: String,
    date: Date,
    issuer: String
  }],
  resume: {
    url: String,
    fileName: String,
    uploadedAt: Date,
    parsedData: {
      skills: [String],
      experience: [String],
      education: [String]
    }
  },
  preferences: {
    jobTypes: [{
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract']
    }],
    locations: [String],
    salaryExpectation: {
      min: Number,
      max: Number
    },
    workMode: [{
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid']
    }]
  },
  placementStatus: {
    type: String,
    enum: ['Not Placed', 'Placed', 'Multiple Offers', 'Rejected'],
    default: 'Not Placed'
  },
  placedCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  offerDetails: {
    package: Number,
    designation: String,
    joiningDate: Date,
    offerLetter: String
  },
  isEligible: {
    type: Boolean,
    default: true
  },
  eligibilityReason: String
}, {
  timestamps: true
});

// Index for efficient queries
studentSchema.index({ 'academicInfo.enrollmentNumber': 1 });
studentSchema.index({ 'academicInfo.branch': 1 });
studentSchema.index({ 'academicInfo.batch': 1 });
studentSchema.index({ 'academicInfo.cgpa': -1 });
studentSchema.index({ 'placementStatus': 1 });

// Virtual for full name
studentSchema.virtual('fullName').get(function() {
  return `${this.personalInfo.firstName} ${this.personalInfo.lastName}`;
});

// Method to check eligibility for a job
studentSchema.methods.checkEligibility = function(jobRequirements) {
  const student = this;
  const reasons = [];
  
  // Check CGPA
  if (jobRequirements.minCGPA && student.academicInfo.cgpa < jobRequirements.minCGPA) {
    reasons.push(`CGPA ${student.academicInfo.cgpa} is below required ${jobRequirements.minCGPA}`);
  }
  
  // Check backlogs
  if (jobRequirements.maxBacklogs !== undefined && student.academicInfo.activeBacklogs > jobRequirements.maxBacklogs) {
    reasons.push(`Active backlogs ${student.academicInfo.activeBacklogs} exceed allowed ${jobRequirements.maxBacklogs}`);
  }
  
  // Check branch
  if (jobRequirements.branches && !jobRequirements.branches.includes(student.academicInfo.branch)) {
    reasons.push(`Branch ${student.academicInfo.branch} not in required branches`);
  }
  
  // Check batch
  if (jobRequirements.batches && !jobRequirements.batches.includes(student.academicInfo.batch)) {
    reasons.push(`Batch ${student.academicInfo.batch} not in required batches`);
  }
  
  return {
    isEligible: reasons.length === 0,
    reasons: reasons
  };
};

module.exports = mongoose.model('Student', studentSchema);
