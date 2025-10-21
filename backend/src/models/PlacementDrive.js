const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  
  // Schedule
  startDate: {
    type: Date,
    required: true
  },
  endDate: Date,
  
  // Rounds
  rounds: [{
    name: String,
    type: {
      type: String,
      enum: ['Aptitude', 'Technical', 'Coding', 'Group Discussion', 'HR', 'Other']
    },
    date: Date,
    time: String,
    duration: String,
    venue: String,
    mode: {
      type: String,
      enum: ['Online', 'Offline', 'Hybrid']
    },
    meetingLink: String,
    instructions: String,
    participants: [{
      student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
      },
      status: {
        type: String,
        enum: ['invited', 'appeared', 'absent', 'cleared', 'rejected'],
        default: 'invited'
      },
      score: Number,
      feedback: String
    }]
  }],
  
  // Coordinators
  coordinators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Status
  status: {
    type: String,
    enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  
  // Results
  results: {
    totalParticipants: Number,
    totalSelected: Number,
    averagePackage: Number,
    publishedAt: Date
  },
  
  // Notifications
  notificationsSent: [{
    type: {
      type: String,
      enum: ['drive_scheduled', 'round_reminder', 'result_published']
    },
    sentAt: Date,
    recipients: Number
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
