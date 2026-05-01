const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  thumbnail: { type: String, default: '' },
  category: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  tags: [String],
  videoUrl: { type: String, default: '' },
  videoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Video' },
  duration: { type: String, default: '0:00' },
  instructor: { type: String, default: 'AI Instructor' },
  lessons: [{
    title: String,
    description: String,
    videoUrl: String,
    duration: String,
    order: Number
  }],
  enrolledCount: { type: Number, default: 0 },
  rating: { type: Number, default: 4.5 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);
