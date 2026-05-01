const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `video_${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['video/mp4', 'video/webm', 'video/ogg'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only video files allowed'));
  },
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});

let Video;
try { Video = require('../models/Video'); } catch(e) {}

// POST /api/videos/upload
router.post('/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No video file provided' });

    const videoData = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      url: `/uploads/${req.file.filename}`,
      size: req.file.size,
      mimeType: req.file.mimetype,
      courseId: req.body.courseId
    };

    if (Video) {
      const video = await Video.create(videoData);
      return res.status(201).json({ message: 'Video uploaded', video });
    }

    res.status(201).json({ message: 'Video uploaded', video: { ...videoData, _id: uuidv4() } });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
});

// GET /api/videos/:id
router.get('/:id', async (req, res) => {
  try {
    if (Video) {
      const video = await Video.findById(req.params.id);
      if (video) return res.json(video);
    }
    res.status(404).json({ message: 'Video not found' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
