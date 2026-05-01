const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String },
  path: { type: String, required: true },
  url: { type: String },
  duration: { type: Number, default: 0 },
  size: { type: Number, default: 0 },
  mimeType: { type: String, default: 'video/mp4' },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  transcriptStatus: { type: String, enum: ['pending', 'processing', 'done'], default: 'pending' },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Video', videoSchema);
