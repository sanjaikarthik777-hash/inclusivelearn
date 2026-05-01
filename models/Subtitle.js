const mongoose = require('mongoose');

const subtitleEntrySchema = new mongoose.Schema({
  startTime: { type: Number, required: true },
  endTime: { type: Number, required: true },
  text: { type: String, required: true },
  signData: {
    gestures: [String],
    intensity: { type: Number, default: 1 },
    speed: { type: Number, default: 1 }
  }
});

const subtitleSchema = new mongoose.Schema({
  videoId: { type: String, required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  language: { type: String, default: 'en' },
  entries: [subtitleEntrySchema],
  vttContent: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subtitle', subtitleSchema);
