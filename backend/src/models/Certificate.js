const mongoose = require('mongoose');

const CertificateSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  studentId: { type: String },
  course: { type: String, required: true },
  hash: { type: String, required: true, unique: true },
  ipfsCID: { type: String },
  txHash: { type: String, required: true },
  issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issueDate: { type: Date, default: Date.now }
}, { timestamps: true });

// Basic text index for similarity search
CertificateSchema.index({ studentName: 'text', course: 'text' });

module.exports = mongoose.model('Certificate', CertificateSchema);
