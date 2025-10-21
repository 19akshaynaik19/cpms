const mongoose = require('mongoose');

const mockTestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: String,
    enum: ['Aptitude', 'Logical Reasoning', 'Technical', 'Coding', 'Domain Specific'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  duration: {
    type: Number,
    required: true // in minutes
  },
  questions: [{
    questionText: {
      type: String,
      required: true
    },
    questionType: {
      type: String,
      enum: ['MCQ', 'Multiple Select', 'True/False', 'Coding'],
      default: 'MCQ'
    },
    options: [String],
    correctAnswer: mongoose.Schema.Types.Mixed,
    explanation: String,
    marks: {
      type: Number,
      default: 1
    },
    negativeMarks: {
      type: Number,
      default: 0
    },
    codeTemplate: String, // for coding questions
    testCases: [mongoose.Schema.Types.Mixed] // for coding questions
  }],
  totalMarks: Number,
  passingMarks: Number,
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  attemptCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const testAttemptSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MockTest',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  answers: [{
    question: mongoose.Schema.Types.ObjectId,
    answer: mongoose.Schema.Types.Mixed,
    isCorrect: Boolean,
    marksObtained: Number,
    timeSpent: Number // in seconds
  }],
  score: {
    obtained: Number,
    total: Number,
    percentage: Number
  },
  startedAt: Date,
  completedAt: Date,
  timeTaken: Number, // in seconds
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'abandoned'],
    default: 'in_progress'
  }
}, {
  timestamps: true
});

const MockTest = mongoose.model('MockTest', mockTestSchema);
const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);

module.exports = { MockTest, TestAttempt };
