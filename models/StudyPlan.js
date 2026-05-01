const mongoose = require('mongoose');

const studyTaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['video', 'quiz', 'review', 'practice', 'break'], required: true },
  durationMins: { type: Number, required: true },
  startTime: { type: String, required: true }, // e.g. "09:00"
  endTime: { type: String, required: true },   // e.g. "09:30"
  isCompleted: { type: Boolean, default: false },
  topic: { type: String }
});

const studyPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  totalAssignedHours: { type: Number, required: true },
  tasks: [studyTaskSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StudyPlan', studyPlanSchema);
