require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const videoRoutes = require('./routes/videos');
const subtitleRoutes = require('./routes/subtitles');
const aiRoutes = require('./routes/ai');
const examRoutes = require('./routes/exams');
const studyPlanRoutes = require('./routes/studyPlan');
const focusRoutes = require('./routes/focus');
const userRoutes = require('./routes/users');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/views', express.static(path.join(__dirname, 'views')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/subtitles', subtitleRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/study-plan', studyPlanRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/users', userRoutes);

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.get('/courses', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'courses.html'));
});

app.get('/course-video', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'course-video.html'));
});

app.get('/course-details', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'course-details.html'));
});

app.get('/ai-tutor', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'ai-tutor.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin', 'dashboard.html'));
});

app.get('/admin/add-course', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin', 'add-course.html'));
});

app.get('/admin/manage-users', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin', 'manage-users.html'));
});

// Connect to MongoDB and Start Server
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/inclusivelearn';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 InclusiveLearn server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('⚠️  Starting server without database (demo mode)...');
    app.listen(PORT, () => {
      console.log(`🚀 InclusiveLearn server running on http://localhost:${PORT} (no DB)`);
    });
  });

module.exports = app;

