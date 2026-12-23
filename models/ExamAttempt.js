const mongoose = require('mongoose');

const ProctoringIncidentSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  incidentType: {
    type: String,
    enum: [
      'NO_FACE_DETECTED', 
      'MULTIPLE_FACES_DETECTED', 
      'FACE_MISMATCH', 
      'HEAD_TURNED_AWAY', 
      'GAZE_DIVERGENCE', 
      'APP_BACKGROUNDED', 
      'SCREEN_CAPTURE_ATTEMPT'
    ],
    required: true
  },
  severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
  confidenceScore: { type: Number, default: 0.9 },
  screenshotUrl: { type: String, default: '' },
  details: { type: String, default: '' },
  reviewed: {
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'DISMISSED'], default: 'PENDING' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, default: '' }
  }
});

const AnswerSubmissionSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  selectedOptionIndex: { type: Number, default: null },
  codeSolution: {
    language: { type: String, default: 'python' },
    sourceCode: { type: String, default: '' }
  },
  subjectiveResponse: { type: String, default: '' },
  fileUploadUrl: { type: String, default: '' },
  isEvaluated: { type: Boolean, default: false },
  awardedScore: { type: Number, default: 0 },
  passedTestCases: { type: Number, default: 0 },
  totalTestCases: { type: Number, default: 0 }
});

const ExamAttemptSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  jobPostId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPost', required: true, index: true },
  roundNumber: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['SCHEDULED', 'IN_PROGRESS', 'SUBMITTED', 'EVALUATED', 'DISQUALIFIED'], 
    default: 'SCHEDULED' 
  },
  startedAt: { type: Date },
  submittedAt: { type: Date },
  answers: [AnswerSubmissionSchema],
  totalScore: { type: Number, default: 0 },
  maxScore: { type: Number, default: 100 },
  proctoringIntegrityScore: { type: Number, default: 100 }, // Degrades from 100 on infractions
  incidents: [ProctoringIncidentSchema],
  interviewerScorecard: {
    evaluatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    codeQualityScore: { type: Number, default: 0 }, // 1-10
    problemSolvingScore: { type: Number, default: 0 }, // 1-10
    communicationScore: { type: Number, default: 0 }, // 1-10
    recommendation: { 
      type: String, 
      enum: ['STRONG_HIRE', 'HIRE', 'NO_HIRE', 'STRONG_NO_HIRE', 'PENDING'], 
      default: 'PENDING' 
    },
    notes: { type: String, default: '' }
  },
  finalDecision: {
    decision: { type: String, enum: ['PENDING', 'SHORTLISTED', 'REJECTED', 'SELECTED'], default: 'PENDING' },
    remarks: { type: String, default: '' },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }
}, { timestamps: true });

module.exports = mongoose.model('ExamAttempt', ExamAttemptSchema);

