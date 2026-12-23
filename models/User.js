const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['ADMIN', 'COMPANY_HR', 'INTERVIEWER', 'CANDIDATE'], 
    default: 'CANDIDATE',
    index: true
  },
  companyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Company',
    default: null 
  },
  phoneNumber: { type: String, trim: true },
  isVerified: { type: Boolean, default: true },
  faceEnrollment: {
    isEnrolled: { type: Boolean, default: false },
    enrolledAt: { type: Date },
    faceEmbedding: { type: [Number], select: false }, // 512-d normalized embedding vector
    referencePhotoUrl: { type: String, default: '' },
    livenessScore: { type: Number, default: 0.0 }
  },
  refreshTokenHash: { type: String, select: false },
  status: { type: String, enum: ['ACTIVE', 'SUSPENDED'], default: 'ACTIVE' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);

