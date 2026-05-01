const express = require('express');
const router = express.Router();
const { authMiddleware: auth } = require('../middleware/auth');
const StudyPlan = require('../models/StudyPlan');
const ExamResult = require('../models/ExamResult');

// POST /api/study-plan -> Generate or update a study plan
router.post('/generate', auth, async (req, res) => {
  try {
    const { availableHours } = req.body; // e.g., 2 for 2 hours
    const userId = req.user.id;

    // 1. Fetch recent exam results to find weak topics
    const recentExams = await ExamResult.find({ userId }).sort({ createdAt: -1 }).limit(3);
    let weakTopics = [];
    recentExams.forEach(exam => {
      if (exam.recommendedTopics) {
        weakTopics.push(...exam.recommendedTopics);
      }
    });

    weakTopics = [...new Set(weakTopics)]; // unique topics
    if (weakTopics.length === 0) weakTopics = ['General Review', 'Advanced Concepts'];

    // 2. Generate tasks based on available hours
    // Assuming each task block is 30 mins
    const totalBlocks = Math.floor((availableHours || 2) * 2);
    let tasks = [];
    
    // Start time at 09:00 AM for simplicity
    let startHour = 9;
    let startMin = 0;

    const formatTime = (h, m) => `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

    for (let i = 0; i < totalBlocks; i++) {
      let type, title, topic;
      
      const endTimeH = startMin + 30 >= 60 ? startHour + 1 : startHour;
      const endTimeM = (startMin + 30) % 60;
      
      if (i % 4 === 3) {
        type = 'break';
        title = 'Take a Short Break';
        topic = 'Rest';
      } else {
        topic = weakTopics[i % weakTopics.length];
        
        // Cycle types
        if (i % 3 === 0) {
          type = 'video';
          title = `Watch lesson on ${topic}`;
        } else if (i % 3 === 1) {
          type = 'practice';
          title = `Practice Questions: ${topic}`;
        } else {
          type = 'review';
          title = `Review Notes: ${topic}`;
        }
      }

      tasks.push({
        title,
        type,
        durationMins: 30,
        startTime: formatTime(startHour, startMin),
        endTime: formatTime(endTimeH, endTimeM),
        isCompleted: false,
        topic
      });

      startHour = endTimeH;
      startMin = endTimeM;
    }

    // 3. Save to database
    // Delete today's existing plan if any to regenerate fresh
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    let plan = await StudyPlan.findOne({ userId, date: { $gte: startOfDay } });
    if (plan) {
      plan.tasks = tasks;
      plan.totalAssignedHours = availableHours || 2;
    } else {
      plan = new StudyPlan({
        userId,
        totalAssignedHours: availableHours || 2,
        tasks
      });
    }

    await plan.save();
    res.json(plan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error generating study plan' });
  }
});

// GET /api/study-plan -> Get today's study plan
router.get('/', auth, async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const plan = await StudyPlan.findOne({ 
      userId: req.user.id, 
      date: { $gte: startOfDay } 
    });

    if (!plan) return res.status(404).json({ message: 'No study plan found for today' });
    res.json(plan);
  } catch (err) {
    res.status(500).json({ message: 'Server Error fetching plan' });
  }
});

// PUT /api/study-plan/:taskId -> Mark task as completed
router.put('/:planId/task/:taskId', auth, async (req, res) => {
  try {
    const { planId, taskId } = req.params;
    const { isCompleted } = req.body;

    const plan = await StudyPlan.findOne({ _id: planId, userId: req.user.id });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });

    const task = plan.tasks.id(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.isCompleted = isCompleted;
    await plan.save();

    res.json(plan);
  } catch (err) {
    res.status(500).json({ message: 'Server Error updating task' });
  }
});

module.exports = router;
