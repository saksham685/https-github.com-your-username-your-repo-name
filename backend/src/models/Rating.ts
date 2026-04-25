import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema({
  value: { type: Number, required: true, min: 1, max: 5 },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  summary: { type: mongoose.Schema.Types.ObjectId, ref: 'Summary', required: true },
}, { timestamps: true });

// Ensure one rating per user per summary
ratingSchema.index({ user: 1, summary: 1 }, { unique: true });

export const Rating = mongoose.model('Rating', ratingSchema);
