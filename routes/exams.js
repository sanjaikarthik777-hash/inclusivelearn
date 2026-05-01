const express = require('express');
const router = express.Router();
const { authMiddleware: auth } = require('../middleware/auth');
const Exam = require('../models/Exam');
const ExamResult = require('../models/ExamResult');
const Course = require('../models/Course');

// Mock data generator for demo purposes
const createDemoExam = async (courseId, courseTitle = 'Course Final Assessment') => {
  const existing = await Exam.findOne({ courseId }).catch(() => null);
  if (existing) return existing;

  let questions = [];
  
  // Topic specific logic for the demo courses
  if (courseId === 'course001') {
    questions = [
      { type: 'mcq', text: 'Which of the following is an algebraic expression?', options: ['2x + 5', 'Circle', 'Vertebrate', 'Noun'], correctAnswer: '2x + 5', points: 1 },
      { type: 'mcq', text: 'What is the sum of angles in a triangle?', options: ['90 degrees', '180 degrees', '360 degrees', '100 degrees'], correctAnswer: '180 degrees', points: 1 },
      { type: 'short_answer', text: 'Briefly explain the role of variables in algebra.', options: [], correctAnswer: 'Keywords: unknown, placeholder, equation, letters', points: 2 }
    ];
  } else if (courseId === 'course002') { // Science
    questions = [
      { type: 'mcq', text: 'What is the building block of all matter?', options: ['Living Cells', 'Atoms', 'Energy', 'Light'], correctAnswer: 'Atoms', points: 1 },
      { type: 'mcq', text: 'Which planet is known as the Red Planet?', options: ['Venus', 'Jupiter', 'Mars', 'Saturn'], correctAnswer: 'Mars', points: 1 },
      { type: 'short_answer', text: 'Explain the difference between kinetic and potential energy.', options: [], correctAnswer: 'Keywords: motion, movement, stored, position', points: 2 }
    ];
  } else if (courseId === 'course004') { // Coding
    questions = [
      { type: 'mcq', text: 'What does a loop do in programming?', options: ['Translates code', 'Repeats code', 'Styles text', 'Connects to internet'], correctAnswer: 'Repeats code', points: 1 },
      { type: 'mcq', text: 'Which data structure uses LIFO (Last In First Out)?', options: ['Queue', 'Tree', 'Array', 'Stack'], correctAnswer: 'Stack', points: 1 },
      { type: 'short_answer', text: 'Explain the purpose of comments in code.', options: [], correctAnswer: 'Keywords: documentation, readable, ignored, explanation', points: 2 }
    ];
  } else {
    // Default fallback
    questions = [
      { type: 'mcq', text: `What is the primary topic of ${courseTitle}?`, options: ['Science', 'History', 'Specialized Knowledge', 'Mathematics'], correctAnswer: 'Specialized Knowledge', points: 1 },
      { type: 'short_answer', text: `Describe your key takeaway from ${courseTitle}.`, options: [], correctAnswer: 'Detailed written reflection', points: 2 }
    ];
  }

  const newExam = new Exam({
    courseId,
    title: `${courseTitle} - Exam`,
    timeLimit: 15,
    questions
  });
  
  await newExam.save().catch(e => console.error('Demo exam save skipped:', e.message));
  return newExam;
};

// GET /api/exams/:courseId -> Fetch exam questions without answers
router.get('/:courseId', auth, async (req, res) => {
  try {
    const courseId = req.params.courseId;
    console.log(`[EXAM GET] Requested courseId:`, courseId);
    
    // Validate course exists (bypass for demo course logic)
    let title = 'General Course';
    if (courseId === 'course001') title = 'Introduction to Mathematics';
    else if (courseId === 'course002') title = 'Science Explorer';
    else if (courseId === 'course004') title = 'Computer Science & Coding';

    // Auto-create demo exam
    let exam;
    try {
      exam = await Exam.findOne({ courseId });
    } catch(e) {} // Ignore CastError if it's not a real ObjectId

    if (!exam) {
       exam = await createDemoExam(courseId, title);
    }

    if (!exam) return res.status(404).json({ message: 'No exam found for this course' });

    // Strip out correct answers before sending to client
    const safeExam = {
      _id: exam._id,
      courseId: exam.courseId,
      title: exam.title,
      timeLimit: exam.timeLimit,
      questions: exam.questions.map(q => ({
        _id: q._id,
        type: q.type,
        text: q.text,
        options: q.options,
        points: q.points
      }))
    };

    res.json(safeExam);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST /api/exams/:courseId/submit -> Submit exam answers
router.post('/:courseId/submit', auth, async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const { examId, userAnswers } = req.body; 
    // userAnswers format: { [questionId]: "user answer string" }

    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    let score = 0;
    let totalScore = 0;
    const evaluatedAnswers = [];
    const weakTopics = [];

    // Evaluate answers
    exam.questions.forEach(q => {
      totalScore += q.points;
      const uAnswer = userAnswers[q._id.toString()] || '';
      
      let isCorrect = false;
      let awardedScore = 0;
      let aiFeedback = '';

      if (q.type === 'mcq') {
        isCorrect = (uAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase());
        awardedScore = isCorrect ? q.points : 0;
        if (!isCorrect) weakTopics.push(q.text.split(' ').slice(0, 3).join(' ') + '...'); // rough topic approx
      } else {
        // Mock AI Evaluation for short answer
        // Check if user answer contains some length or keywords
        if (uAnswer.trim().length > 15) {
          isCorrect = true;
          awardedScore = q.points;
          aiFeedback = 'Excellent insight. You captured the core concept clearly.';
        } else if (uAnswer.trim().length > 5) {
          isCorrect = false;
          awardedScore = Math.floor(q.points / 2);
          aiFeedback = 'Partial understanding. Try to elaborate on the impact of accessibility.';
          weakTopics.push('Inclusive Education Concepts');
        } else {
          isCorrect = false;
          awardedScore = 0;
          aiFeedback = 'Needs improvement. The answer was too brief.';
          weakTopics.push('Inclusive Education Concepts');
        }
      }

      score += awardedScore;
      
      evaluatedAnswers.push({
        questionId: q._id,
        questionText: q.text,
        providedAnswer: uAnswer,
        correctAnswer: q.type === 'mcq' ? q.correctAnswer : 'Detailed written explanation required.',
        isCorrect,
        score: awardedScore,
        aiFeedback
      });
    });

    // Generate overall feedback
    const percentage = (score / totalScore) * 100;
    let overallFeedback = '';
    if (percentage >= 80) overallFeedback = "Outstanding performance! You have a solid grasp of the course material.";
    else if (percentage >= 50) overallFeedback = "Good effort, but there is room for improvement in some areas.";
    else overallFeedback = "You might need to review the course videos again. Pay close attention to the weak topics.";

    // Save result
    const result = new ExamResult({
      userId: req.user.id,
      courseId: courseId === 'course001' ? null : courseId, // handle mock id
      examId,
      score,
      totalScore,
      answers: evaluatedAnswers,
      overallFeedback,
      recommendedTopics: weakTopics.length > 0 ? [...new Set(weakTopics)] : ['Advanced Topics']
    });

    // Save only if courseId is a real mongo ID
    if (courseId !== 'course001') {
      await result.save();
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

module.exports = router;
