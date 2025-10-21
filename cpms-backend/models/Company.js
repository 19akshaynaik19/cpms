const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyInfo: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    website: String,
    logo: String,
    industry: {
      type: String,
      required: true
    },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
    },
    foundedYear: Number,
    description: String,
    headquarters: {
      city: String,
      state: String,
      country: String
    }
  },
  contactInfo: {
    primaryContact: {
      name: {
        type: String,
        required: true
      },
      designation: String,
      email: {
        type: String,
        required: true
      },
      phone: {
        type: String,
        required: true
      }
    },
    hrContact: {
      name: String,
      email: String,
      phone: String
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
    }
  },
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date,
    documents: [{
      type: String,
      url: String,
      uploadedAt: Date
    }]
  },
  preferences: {
    preferredBranches: [{
      type: String,
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AE', 'Other']
    }],
    preferredBatches: [String],
    minCGPA: {
      type: Number,
      default: 0
    },
    maxBacklogs: {
      type: Number,
      default: 0
    },
    preferredLocations: [String],
    workMode: [{
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid']
    }]
  },
  stats: {
    totalJobsPosted: {
      type: Number,
      default: 0
    },
    totalDrives: {
      type: Number,
      default: 0
    },
    totalHired: {
      type: Number,
      default: 0
    },
    averagePackage: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
companySchema.index({ 'companyInfo.name': 1 });
companySchema.index({ 'companyInfo.industry': 1 });
companySchema.index({ 'verification.isVerified': 1 });
companySchema.index({ 'isActive': 1 });

module.exports = mongoose.model('Company', companySchema);
