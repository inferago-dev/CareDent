import GalleryItem from '../models/GalleryItem.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { publicUrlFor } from '../middleware/upload.js';

export const publicGallery = asyncHandler(async (_req, res) => {
  const items = await GalleryItem.find({ isActive: true }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const adminListGallery = asyncHandler(async (_req, res) => {
  const items = await GalleryItem.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const adminUploadGallery = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image file was uploaded');
  if (!req.file.mimetype?.startsWith('image/')) {
    throw ApiError.badRequest('Only image files (JPG, PNG, WebP, AVIF) are allowed in the gallery');
  }

  const title = (req.body.title || req.file.originalname || 'Clinic Installation').trim().slice(0, 140);
  const caption = (req.body.caption || '').trim().slice(0, 300);
  const category = req.body.category || 'Clinic Installations';

  const item = await GalleryItem.create({
    title,
    caption,
    category,
    imageUrl: publicUrlFor(req.file),
  });

  res.status(201).json({ success: true, data: item });
});

export const adminDeleteGallery = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findByIdAndDelete(req.params.id);
  if (!item) throw ApiError.notFound('Gallery photo not found');
  res.json({ success: true, message: 'Gallery photo deleted' });
});
