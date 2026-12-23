const mongoose = require('mongoose');

const RoundConfigSchema = new mongoose.Schema({
  roundNumber: { type: Number, required: true }, // 1 = Assignment, 2 = Interview, 3 = Final HR
  roundType: { 
    type: String, 
    enum: ['ASSIGNMENT', 'TECHNICAL_INTERVIEW', 'HR_FINAL'], 
    required: true 
  },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  cutoffScore: { type: Number, default: 60 },
  durationMinutes: { type: Number, default: 60 },
  isProctoringEnabled: { type: Boolean, default: true },
  questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }]
});

const JobPostSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
  title: { type: String, required: true, trim: true },
  department: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, default: 'Remote' },
  salaryRange: { type: String, default: '$80,000 - $120,000' },
  status: { type: String, enum: ['DRAFT', 'PUBLISHED', 'CLOSED'], default: 'PUBLISHED' },
  rounds: [RoundConfigSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('JobPost', JobPostSchema);

