const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  domain: { type: String, unique: true, lowercase: true },
  logoUrl: { type: String, default: '' },
  industry: { type: String, default: 'Technology' },
  settings: {
    strictProctoring: { type: Boolean, default: true },
    allowRetakes: { type: Boolean, default: false },
    absenceTimeoutSeconds: { type: Number, default: 3 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Company', CompanySchema);

