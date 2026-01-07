import mongoose from 'mongoose';

const verificationSchema = new mongoose.Schema({
  certificateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certificate',
    required: true,
  },
  verifiedBy: {
    type: String, // IP address or email
  },
  verifiedAt: {
    type: Date,
    default: Date.now,
  },
  verificationMethod: {
    type: String,
    enum: ['id', 'qr', 'image'],
    required: true,
  },
  location: {
    ip: String,
    country: String,
    city: String,
  },
});

// Index for analytics queries
verificationSchema.index({ certificateId: 1, verifiedAt: -1 });
verificationSchema.index({ verifiedAt: -1 });

const Verification = mongoose.model('Verification', verificationSchema);

export default Verification;
