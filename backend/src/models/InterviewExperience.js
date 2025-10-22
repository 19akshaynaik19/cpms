const mongoose = require('mongoose');

const interviewExperienceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  role: {
    type: String,
    required: true
  },
  interviewDate: Date,
  
  // Interview Details
  rounds: [{
    name: String,
    type: {
      type: String,
      enum: ['Aptitude', 'Technical', 'Coding', 'Group Discussion', 'HR', 'Other']
    },
    description: String,
    questions: [String],
    duration: String,
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard']
    }
  }],
  
  overallExperience: {
    type: String,
    required: true
  },
  
  tips: [String],
  
  outcome: {
    type: String,
    enum: ['Selected', 'Rejected', 'In Progress', 'Withdrawn'],
    required: true
  },
  
  package: Number,
  
  // Ratings
  rating: {
    interviewProcess: Number,
    difficulty: Number,
    overallExperience: Number
  },
  
  isAnonymous: {
    type: Boolean,
    default: false
  },
  
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // Engagement
  helpful: {
    type: Number,
    default: 0
  },
  helpfulBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('InterviewExperience', interviewExperienceSchema);
