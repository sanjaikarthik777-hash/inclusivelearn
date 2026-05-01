const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  courseId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    default: 'Course Final Assessment'
  },
  timeLimit: {
    type: Number, // in minutes
    default: 15
  },
  questions: [{
    type: {
      type: String,
      enum: ['mcq', 'short_answer'],
      required: true
    },
    text: {
      type: String,
      required: true
    },
    options: [{ // Only used if type is 'mcq'
      type: String
    }],
    correctAnswer: { // Stores specific correct answer for MCQ, or reference keyword logic for Short Answer
      type: String,
      required: true
    },
    points: {
      type: Number,
      default: 1
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Exam', examSchema);
