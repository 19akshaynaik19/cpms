const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  academicYear: {
    type: String,
    required: true
  },
  
  // Overall Statistics
  totalStudents: Number,
  placedStudents: Number,
  unplacedStudents: Number,
  higherStudies: Number,
  notInterested: Number,
  
  placementPercentage: Number,
  
  // Package Statistics
  packages: {
    highest: Number,
    lowest: Number,
    average: Number,
    median: Number
  },
  
  // Branch-wise Statistics
  branchWise: [{
    branch: String,
    totalStudents: Number,
    placed: Number,
    placementPercentage: Number,
    averagePackage: Number,
    highestPackage: Number
  }],
  
  // Company-wise Statistics
  companyWise: [{
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company'
    },
    studentsHired: Number,
    averagePackage: Number,
    roles: [String]
  }],
  
  // Package Distribution
  packageDistribution: [{
    range: String, // e.g., "3-5 LPA"
    count: Number
  }],
  
  // Monthly Trends
  monthlyTrends: [{
    month: String,
    placementsCount: Number,
    companiesVisited: Number,
    offersGiven: Number
  }],
  
  // Skill Demand Analysis
  skillsDemand: [{
    skill: String,
    demandCount: Number,
    averagePackage: Number
  }],
  
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Analytics', analyticsSchema);
