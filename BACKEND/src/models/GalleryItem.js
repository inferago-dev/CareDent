import mongoose from 'mongoose';

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    caption: { type: String, trim: true, maxlength: 300, default: '' },
    category: {
      type: String,
      enum: ['Clinic Installations', 'Dental Chairs', 'Equipment', 'Utility & Sterilization'],
      default: 'Clinic Installations',
    },
    imageUrl: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryItemSchema.index({ isActive: 1, createdAt: -1 });

export default mongoose.model('GalleryItem', galleryItemSchema);
