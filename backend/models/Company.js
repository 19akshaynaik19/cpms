const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  companyInfo: {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true
    },
    logo: {
      public_id: String,
      url: String
    },
    website: {
      type: String,
      match: [/^https?:\/\/.+/, 'Please enter a valid website URL']
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      enum: [
        'Information Technology',
        'Software Development',
        'Consulting',
        'Financial Services',
        'Healthcare',
        'Manufacturing',
        'E-commerce',
        'Telecommunications',
        'Automotive',
        'Aerospace',
        'Energy',
        'Education',
        'Government',
        'Non-profit',
        'Other'
      ]
    },
    size: {
      type: String,
      enum: ['startup', 'small', 'medium', 'large', 'enterprise'],
      required: true
    },
    founded: Number,
    description: {
      type: String,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    headquarters: {
      city: String,
      state: String,
      country: String
    },
    locations: [{
      city: String,
      state: String,
      country: String,
      isHeadquarters: {
        type: Boolean,
        default: false
      }
    }]
  },
  contactInfo: {
    primaryContact: {
      name: {
        type: String,
        required: [true, 'Primary contact name is required']
      },
      designation: String,
      email: {
        type: String,
        required: [true, 'Primary contact email is required'],
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
      },
      phone: {
        type: String,
        required: [true, 'Primary contact phone is required']
      }
    },
    hrContacts: [{
      name: String,
      designation: String,
      email: String,
      phone: String,
      department: String
    }],
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      pincode: String
    }
  },
  verificationInfo: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date,
    verificationDocuments: [{
      type: String,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }],
    gstNumber: String,
    panNumber: String,
    registrationNumber: String
  },
  placementHistory: [{
    year: Number,
    studentsHired: Number,
    averagePackage: Number,
    highestPackage: Number,
    lowestPackage: Number,
    branches: [{
      name: String,
      count: Number
    }],
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      comments: String
    }
  }],
  preferences: {
    preferredBranches: [{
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
    minimumCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: 6.0
    },
    allowBacklogs: {
      type: Boolean,
      default: false
    },
    maxBacklogs: {
      type: Number,
      default: 0
    },
    preferredBatches: [Number],
    skillsRequired: [String],
    experienceRequired: {
      min: {
        type: Number,
        default: 0
      },
      max: Number
    }
  },
  socialMedia: {
    linkedin: String,
    twitter: String,
    facebook: String,
    instagram: String,
    youtube: String
  },
  ratings: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    review: String,
    categories: {
      interviewProcess: Number,
      workCulture: Number,
      compensation: Number,
      careerGrowth: Number,
      workLifeBalance: Number
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  statistics: {
    totalJobsPosted: {
      type: Number,
      default: 0
    },
    totalApplicationsReceived: {
      type: Number,
      default: 0
    },
    totalStudentsHired: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0
    },
    responseRate: {
      type: Number,
      default: 0
    }
  },
  settings: {
    autoApproveApplications: {
      type: Boolean,
      default: false
    },
    allowDirectApplications: {
      type: Boolean,
      default: true
    },
    notificationPreferences: {
      email: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      },
      inApp: {
        type: Boolean,
        default: true
      }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for average rating
companySchema.virtual('averageRating').get(function() {
  if (this.ratings.length === 0) return 0;
  const sum = this.ratings.reduce((acc, rating) => acc + rating.rating, 0);
  return (sum / this.ratings.length).toFixed(1);
});

// Virtual for total reviews
companySchema.virtual('totalReviews').get(function() {
  return this.ratings.length;
});

// Indexes for performance
companySchema.index({ 'companyInfo.name': 'text', 'companyInfo.description': 'text' });
companySchema.index({ 'companyInfo.industry': 1 });
companySchema.index({ 'verificationInfo.isVerified': 1 });
companySchema.index({ 'user': 1 });

// Pre-save middleware to update statistics
companySchema.pre('save', function(next) {
  // Update average rating
  if (this.ratings.length > 0) {
    const sum = this.ratings.reduce((acc, rating) => acc + rating.rating, 0);
    this.statistics.averageRating = (sum / this.ratings.length);
  }
  next();
});

// Method to add rating
companySchema.methods.addRating = function(studentId, ratingData) {
  // Check if student has already rated
  const existingRating = this.ratings.find(r => r.student.toString() === studentId.toString());
  
  if (existingRating) {
    // Update existing rating
    Object.assign(existingRating, ratingData);
  } else {
    // Add new rating
    this.ratings.push({
      student: studentId,
      ...ratingData
    });
  }
  
  return this.save();
};

module.exports = mongoose.model('Company', companySchema);