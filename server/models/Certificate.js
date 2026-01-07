import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  certificateId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: false,
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template',
    default: null,
  },
  recipientName: {
    type: String,
    required: [true, 'Please provide recipient name'],
    trim: true,
  },
  recipientEmail: {
    type: String,
    required: [true, 'Please provide recipient email'],
    lowercase: true,
    trim: true,
  },
  courseName: {
    type: String,
    required: [true, 'Please provide course/program name'],
    trim: true,
  },
  issueDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
  },
  certificateImage: {
    type: String, // Cloudinary URL
    required: true,
  },
  qrCodeImage: {
    type: String, // Cloudinary URL
    required: true,
  },
  blockchainHash: {
    type: String,
  },
  blockchainTxHash: {
    type: String,
  },
  status: {
    type: String,
    enum: ['active', 'revoked'],
    default: 'active',
  },
  metadata: {
    grade: String,
    duration: String,
    description: String,
    instructor: String,
  },
  verificationCount: {
    type: Number,
    default: 0,
  },
  lastVerifiedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for faster searches
certificateSchema.index({ organizationId: 1, createdAt: -1 });
certificateSchema.index({ recipientEmail: 1 });
certificateSchema.index({ status: 1 });

const Certificate = mongoose.model('Certificate', certificateSchema);

export default Certificate;
