const express = require('express');
const router = express.Router();
const { authMiddleware: auth } = require('../middleware/auth');
const FocusData = require('../models/FocusData');

// POST /api/focus/track -> Record active/idle time
router.post('/track', auth, async (req, res) => {
  try {
    const { activeDelta, idleDelta } = req.body; 
    // Deltas are in seconds sent periodically (e.g. every minute)
    
    // Normalize date to current day
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    let focusData = await FocusData.findOne({ 
      userId: req.user.id, 
      date: startOfDay 
    });

    if (!focusData) {
      focusData = new FocusData({
        userId: req.user.id,
        date: startOfDay,
        activeTime: activeDelta || 0,
        idleTime: idleDelta || 0,
        sessions: 1
      });
    } else {
      if (activeDelta) focusData.activeTime += activeDelta;
      if (idleDelta) focusData.idleTime += idleDelta;
      focusData.lastUpdated = Date.now();
      
      // If idle time threshold hit recently, they might be starting a new session
      // (Optional heuristic implementation)
    }

    await focusData.save();

    // AI smart alert simple rule heuristics
    let suggestion = null;
    if (activeDelta > 0 && focusData.activeTime > 3600 && (focusData.activeTime % 3600 < 60)) {
      suggestion = 'You have been studying for over an hour. Consider taking a 5-minute stretch break!';
    } else if (idleDelta > 300) {
      // If they send a huge idle chunk in one go (5 mins)
      suggestion = 'Do you need a study break? Your focus has been idle for a while.';
    }

    res.json({
      activeTime: focusData.activeTime,
      idleTime: focusData.idleTime,
      suggestion
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error tracking focus' });
  }
});

// GET /api/focus -> Get today's focus metrics
router.get('/', auth, async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const data = await FocusData.findOne({ userId: req.user.id, date: startOfDay });
    res.json(data || { activeTime: 0, idleTime: 0 });
  } catch (err) {
    res.status(500).json({ message: 'Server Error fetching focus data' });
  }
});

module.exports = router;
