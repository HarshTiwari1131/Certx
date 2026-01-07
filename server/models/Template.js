import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  templateName: {
    type: String,
    required: [true, 'Please provide template name'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  courseName: {
    type: String,
    default: '',
  },
  defaultValidity: {
    type: Number, // days
    default: null,
  },
  layout: {
    type: String,
    enum: ['modern', 'classic', 'elegant'],
    default: 'modern',
  },
  templateImage: {
    type: String, // Cloudinary URL
  },
  category: {
    type: String,
    default: 'general',
  },
  fields: {
    type: Array,
    default: [],
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Template = mongoose.model('Template', templateSchema);

export default Template;
