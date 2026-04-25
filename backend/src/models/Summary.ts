import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema({
  title: { type: String, required: true },
  courseName: { type: String, required: true },
  lectureDate: { type: Date, required: true },
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export const Summary = mongoose.model('Summary', summarySchema);
