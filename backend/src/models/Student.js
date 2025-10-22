const mongoose = require('mongoose');
const User = require('./User');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Personal Information
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  
  // Social Links
  linkedIn: String,
  github: String,
  portfolio: String,
  
  // Academic Details
  enrollmentNumber: {
    type: String,
    required: true,
    unique: true
  },
  branch: {
    type: String,
    required: true,
    enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'OTHER']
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
  tenthMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  twelfthMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  backlogs: {
    current: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      default: 0
    }
  },
  
  // Resume & Documents
  resume: {
    url: String,
    publicId: String,
    uploadedAt: Date,
    parsedData: {
      skills: [String],
      experience: String,
      projects: String
    }
  },
  documents: [{
    type: {
      type: String,
      enum: ['marksheet', 'certificate', 'id_proof', 'other']
    },
    name: String,
    url: String,
    publicId: String,
    uploadedAt: Date
  }],
  
  // Skills & Achievements
  skills: [{
    name: String,
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert']
    }
  }],
  certifications: [{
    name: String,
    organization: String,
    issueDate: Date,
    credentialId: String,
    credentialUrl: String
  }],
  projects: [{
    title: String,
    description: String,
    technologies: [String],
    githubUrl: String,
    liveUrl: String,
    startDate: Date,
    endDate: Date
  }],
  achievements: [{
    title: String,
    description: String,
    date: Date
  }],
  
  // Platform Integrations (optional)
  platforms: {
    hackerrank: {
      username: String,
      score: Number
    },
    leetcode: {
      username: String,
      rating: Number
    },
    coursera: {
      email: String,
      courses: Number
    }
  },
  
  // Placement Details
  placementStatus: {
    type: String,
    enum: ['unplaced', 'placed', 'higher_studies', 'not_interested'],
    default: 'unplaced'
  },
  offers: [{
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company'
    },
    role: String,
    package: Number,
    joiningDate: Date,
    offerLetter: {
      url: String,
      publicId: String
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    }
  }],
  
  // Applications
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
      enum: ['applied', 'shortlisted', 'rejected', 'selected'],
      default: 'applied'
    },
    rounds: [{
      name: String,
      status: {
        type: String,
        enum: ['pending', 'cleared', 'failed']
      },
      date: Date,
      feedback: String
    }]
  }],
  
  // Profile Completion
  profileCompletion: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate profile completion
studentSchema.methods.calculateProfileCompletion = function() {
  let completion = 0;
  const fields = [
    this.firstName, this.lastName, this.phone, this.branch,
    this.cgpa, this.resume?.url, this.skills?.length > 0,
    this.linkedIn, this.github
  ];
  
  fields.forEach(field => {
    if (field) completion += 100 / fields.length;
  });
  
  this.profileCompletion = Math.round(completion);
  return this.profileCompletion;
};

module.exports = mongoose.model('Student', studentSchema);
