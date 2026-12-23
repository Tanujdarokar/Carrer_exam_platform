const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  type: { 
    type: String, 
    enum: ['MCQ', 'CODING', 'SUBJECTIVE'], 
    required: true, 
    index: true 
  },
  title: { type: String, required: true },
  prompt: { type: String, required: true },
  category: { type: String, default: 'General' },
  difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'MEDIUM' },
  points: { type: Number, default: 10 },
  negativeMarks: { type: Number, default: 0 },
  
  // MCQ Options
  mcqOptions: [{
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false }
  }],

  // Coding Configuration
  codingConfig: {
    allowedLanguages: [{ type: String, default: 'python' }],
    starterCode: [{ language: String, code: String }],
    testCases: [{
      input: String,
      expectedOutput: String,
      isHidden: { type: Boolean, default: true },
      timeLimitMs: { type: Number, default: 2000 }
    }]
  },

  // Subjective Guidelines
  rubricGuidelines: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Question', QuestionSchema);

