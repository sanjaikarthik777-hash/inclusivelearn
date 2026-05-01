const express = require('express');
const router = express.Router();

let Subtitle;
try { Subtitle = require('../models/Subtitle'); } catch(e) {}

const courseTopics = {
  'course001': { topic: 'Mathematics', keyword1: 'math', keyword2: 'numbers', keyword3: 'algebra' },
  'course002': { topic: 'Science Explorer', keyword1: 'science', keyword2: 'matter', keyword3: 'biology' },
  'course003': { topic: 'English Language Arts', keyword1: 'english', keyword2: 'grammar', keyword3: 'reading' },
  'course004': { topic: 'Computer Science', keyword1: 'coding', keyword2: 'programming', keyword3: 'algorithms' },
  'course005': { topic: 'History & Social Studies', keyword1: 'history', keyword2: 'civilization', keyword3: 'geography' },
  'course006': { topic: 'Art & Creative Expression', keyword1: 'art', keyword2: 'drawing', keyword3: 'creativity' },
  'course007': { topic: 'Advanced Web Development', keyword1: 'web', keyword2: 'react', keyword3: 'backend' },
  'course008': { topic: 'Financial Literacy', keyword1: 'finance', keyword2: 'budgeting', keyword3: 'saving' },
  'course009': { topic: 'Introduction to Psychology', keyword1: 'psychology', keyword2: 'mind', keyword3: 'behavior' },
  'course010': { topic: 'Digital Marketing Fundamentals', keyword1: 'marketing', keyword2: 'seo', keyword3: 'business' },
  'course011': { topic: 'Graphic Design Masterclass', keyword1: 'design', keyword2: 'typography', keyword3: 'color' },
  'course012': { topic: 'Mobile App with Flutter', keyword1: 'flutter', keyword2: 'mobile', keyword3: 'UI' },
  'course013': { topic: 'Data Science with Python', keyword1: 'data', keyword2: 'python', keyword3: 'machine learning' },
  'course014': { topic: 'Public Speaking Confidence', keyword1: 'speaking', keyword2: 'presentation', keyword3: 'confidence' },
  'course015': { topic: 'Culinary Arts Basics', keyword1: 'cooking', keyword2: 'food', keyword3: 'recipe' },
  'course016': { topic: 'Yoga and Mindfulness', keyword1: 'yoga', keyword2: 'mindfulness', keyword3: 'breathe' },
  'course017': { topic: 'Blockchain Technology', keyword1: 'blockchain', keyword2: 'crypto', keyword3: 'contracts' },
  'course018': { topic: 'Creative Writing Workshop', keyword1: 'writing', keyword2: 'story', keyword3: 'fiction' },
  'course019': { topic: 'Cybersecurity for Beginners', keyword1: 'security', keyword2: 'cyber', keyword3: 'password' },
  'course020': { topic: 'Music Production Basics', keyword1: 'music', keyword2: 'audio', keyword3: 'production' }
};

const generateDemoSubtitles = (videoId) => {
  const match = videoId.match(/course\d{3}/) || ['course001'];
  const data = courseTopics[match[0]] || courseTopics['course001'];
  
  return {
    videoId,
    entries: [
      { startTime: 0, endTime: 4, text: `Welcome to this inclusive lesson on ${data.topic}.`, signData: { gestures: ['welcome', 'learning', data.keyword1], intensity: 1 } },
      { startTime: 4, endTime: 9, text: "Today we will explore some exciting concepts together.", signData: { gestures: ['explore', 'concept'], intensity: 1.2 } },
      { startTime: 9, endTime: 14, text: "Every student deserves equal access to education.", signData: { gestures: ['student', 'equal', 'education'], intensity: 1 } },
      { startTime: 14, endTime: 19, text: "Sign language helps bridge communication barriers.", signData: { gestures: ['sign', 'language', 'communication'], intensity: 1.3 } },
      { startTime: 19, endTime: 24, text: "Our AI system translates speech in real time.", signData: { gestures: ['AI', 'translate', 'speech'], intensity: 1.1 } },
      { startTime: 24, endTime: 30, text: `Let us begin by understanding the main aspects of ${data.keyword1}.`, signData: { gestures: ['begin', 'understand', data.keyword1], intensity: 1 } },
      { startTime: 30, endTime: 36, text: `The cornerstone of this field lies in ${data.keyword2}.`, signData: { gestures: [data.keyword2, 'foundation'], intensity: 1.2 } },
      { startTime: 36, endTime: 42, text: "Understanding these concepts will help you grow.", signData: { gestures: ['understand', 'concept', 'grow'], intensity: 1 } },
      { startTime: 42, endTime: 48, text: `Next, we must consider the impact of ${data.keyword3}.`, signData: { gestures: ['consider', 'impact', data.keyword3], intensity: 1.1 } },
      { startTime: 48, endTime: 54, text: "Everything connects together to form the complete picture.", signData: { gestures: ['connect', 'form', 'picture'], intensity: 1 } },
      { startTime: 54, endTime: 60, text: "Practice makes perfect when learning any new skill.", signData: { gestures: ['practice', 'perfect', 'learning'], intensity: 1.2 } },
      { startTime: 60, endTime: 66, text: "Thank you for being part of this lesson today.", signData: { gestures: ['thank', 'lesson', 'today'], intensity: 1 } },
      { startTime: 66, endTime: 72, text: "Remember to practice what you have learned.", signData: { gestures: ['practice', 'learned'], intensity: 1.1 } },
      { startTime: 72, endTime: 78, text: "See you in the next lesson. Keep learning!", signData: { gestures: ['next', 'learning'], intensity: 1.3 } }
    ]
  };
};

// GET /api/subtitles/:videoId
router.get('/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;
    if (Subtitle) {
      const sub = await Subtitle.findOne({ videoId });
      if (sub) return res.json(sub);
    }
    res.json(generateDemoSubtitles(videoId));
  } catch (err) {
    res.json(generateDemoSubtitles(req.params.videoId));
  }
});

// POST /api/subtitles (save subtitles)
router.post('/', async (req, res) => {
  try {
    const { videoId, entries } = req.body;
    if (Subtitle) {
      const sub = await Subtitle.findOneAndUpdate(
        { videoId },
        { videoId, entries },
        { upsert: true, new: true }
      );
      return res.status(201).json(sub);
    }
    res.status(201).json({ videoId, entries, message: 'Subtitles saved (demo mode)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
