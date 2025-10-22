const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    unique: true
  },
  logo: {
    url: String,
    publicId: String
  },
  description: String,
  industry: {
    type: String,
    required: true
  },
  website: String,
  
  // Contact Information
  contactPerson: {
    name: String,
    designation: String,
    email: String,
    phone: String
  },
  hrDetails: [{
    name: String,
    email: String,
    phone: String,
    designation: String
  }],
  
  // Company Details
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    pincode: String
  },
  employeeCount: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
  },
  
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  
  // Statistics
  stats: {
    totalDrives: {
      type: Number,
      default: 0
    },
    totalHired: {
      type: Number,
      default: 0
    },
    averagePackage: Number
  },
  
  // Rating & Reviews
  rating: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    rating: Number,
    comment: String,
    isAnonymous: Boolean,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Company', companySchema);
