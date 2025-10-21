const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    minCGPA: {
      type: Number,
      required: true
    },
    maxBacklogs: {
      type: Number,
      default: 0
    },
    branches: [{
      type: String,
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AE', 'Other']
    }],
    batches: [String],
    skills: [String],
    experience: {
      min: {
        type: Number,
        default: 0
      },
      max: {
        type: Number,
        default: 0
      }
    }
  },
  package: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    type: {
      type: String,
      enum: ['CTC', 'LPA', 'Fixed', 'Negotiable'],
      default: 'LPA'
    }
  },
  location: {
    city: String,
    state: String,
    country: {
      type: String,
      default: 'India'
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      required: true
    }
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Internship', 'Contract'],
    required: true
  },
  selectionProcess: {
    rounds: [{
      name: {
        type: String,
        required: true
      },
      type: {
        type: String,
        enum: ['Aptitude', 'Technical', 'HR', 'Group Discussion', 'Presentation', 'Other']
      },
      duration: Number, // in minutes
      description: String,
      weightage: Number // percentage
    }],
    totalRounds: {
      type: Number,
      required: true
    }
  },
  applicationDeadline: {
    type: Date,
    required: true
  },
  driveDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Active', 'Closed', 'Cancelled'],
    default: 'Draft'
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  tags: [String],
  benefits: [String],
  applicationCount: {
    type: Number,
    default: 0
  },
  shortlistedCount: {
    type: Number,
    default: 0
  },
  hiredCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for efficient queries
jobSchema.index({ company: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ 'requirements.branches': 1 });
jobSchema.index({ 'requirements.batches': 1 });
jobSchema.index({ applicationDeadline: 1 });
jobSchema.index({ driveDate: 1 });
jobSchema.index({ createdAt: -1 });

// Method to check if job is active
jobSchema.methods.isActive = function() {
  const now = new Date();
  return this.status === 'Active' && this.applicationDeadline > now;
};

// Method to get eligible students count (virtual)
jobSchema.virtual('eligibleStudentsCount').get(function() {
  // This would be calculated in the service layer
  return 0;
});

module.exports = mongoose.model('Job', jobSchema);
