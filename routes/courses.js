const express = require('express');
const router = express.Router();

let Course;
try { Course = require('../models/Course'); } catch(e) {}

// Demo courses data
const demoCourses = [
  {
    _id: 'course001',
    title: 'Introduction to Mathematics',
    description: 'Learn fundamental math concepts with visual aids, sign language support, and audio narration for all learners.',
    thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=250&fit=crop',
    category: 'Mathematics',
    level: 'Beginner',
    tags: ['math', 'algebra', 'numbers'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '2h 30m',
    instructor: 'Dr. Priya Sharma',
    enrolledCount: 1240,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Numbers & Operations', description: 'Understanding basic number operations', duration: '20:00', order: 1 },
      { title: 'Algebra Basics', description: 'Introduction to variables and equations', duration: '25:00', order: 2 },
      { title: 'Geometry Fundamentals', description: 'Shapes, angles and measurements', duration: '30:00', order: 3 }
    ]
  },
  {
    _id: 'course002',
    title: 'Science Explorer',
    description: 'Explore the wonders of science through interactive experiments, with full accessibility support.',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop',
    category: 'Science',
    level: 'Intermediate',
    tags: ['science', 'biology', 'chemistry', 'physics'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: '3h 15m',
    instructor: 'Prof. Rahul Verma',
    enrolledCount: 980,
    rating: 4.7,
    isPublished: true,
    lessons: [
      { title: 'Matter & Energy', description: 'Understanding the building blocks of nature', duration: '25:00', order: 1 },
      { title: 'Living Organisms', description: 'Biology of plants and animals', duration: '30:00', order: 2 }
    ]
  },
  {
    _id: 'course003',
    title: 'English Language Arts',
    description: 'Build strong reading, writing, and communication skills with accessibility features for all learners.',
    thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=250&fit=crop',
    category: 'Language',
    level: 'Beginner',
    tags: ['english', 'grammar', 'writing', 'reading'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: '2h 00m',
    instructor: 'Ms. Anjali Patel',
    enrolledCount: 1560,
    rating: 4.9,
    isPublished: true,
    lessons: [
      { title: 'Grammar Essentials', description: 'Parts of speech and sentence structure', duration: '20:00', order: 1 }
    ]
  },
  {
    _id: 'course004',
    title: 'Computer Science & Coding',
    description: 'Learn programming concepts and problem-solving with inclusive tools designed for every learner.',
    thumbnail: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=250&fit=crop',
    category: 'Technology',
    level: 'Intermediate',
    tags: ['coding', 'python', 'algorithms', 'programming'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: '4h 00m',
    instructor: 'Mr. Arjun Singh',
    enrolledCount: 2100,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Introduction to Coding', description: 'Variables, loops and functions', duration: '35:00', order: 1 },
      { title: 'Data Structures', description: 'Arrays, lists and dictionaries', duration: '40:00', order: 2 }
    ]
  },
  {
    _id: 'course005',
    title: 'History & Social Studies',
    description: 'Discover world history and social studies through engaging stories and accessible multimedia.',
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&h=250&fit=crop',
    category: 'History',
    level: 'Beginner',
    tags: ['history', 'geography', 'civics'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    duration: '1h 45m',
    instructor: 'Dr. Meera Krishnan',
    enrolledCount: 870,
    rating: 4.6,
    isPublished: true,
    lessons: [
      { title: 'Ancient Civilizations', description: 'From Mesopotamia to Egypt', duration: '25:00', order: 1 }
    ]
  },
  {
    _id: 'course006',
    title: 'Art & Creative Expression',
    description: 'Explore creativity through art, with tactile descriptions and audio guidance for all learners.',
    thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=250&fit=crop',
    category: 'Arts',
    level: 'Advanced',
    tags: ['art', 'drawing', 'painting', 'creativity'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    duration: '2h 20m',
    instructor: 'Ms. Kavya Reddy',
    enrolledCount: 650,
    rating: 4.7,
    isPublished: true,
    lessons: [
      { title: 'Color Theory', description: 'Understanding colors and combinations', duration: '20:00', order: 1 }
    ]
  },
  {
    _id: 'course007',
    title: 'Advanced Web Development',
    description: 'Master full-stack web development using modern technologies. Learn React, Node.js, and MongoDB.',
    thumbnail: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&h=250&fit=crop',
    category: 'Technology',
    level: 'Advanced',
    tags: ['web', 'react', 'node'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    duration: '5h 30m',
    instructor: 'Mr. David Lee',
    enrolledCount: 3100,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Frontend Frameworks', description: 'Deep dive into React', duration: '40:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' },
      { title: 'Backend APIs', description: 'Building RESTful APIs', duration: '55:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4' }
    ]
  },
  {
    _id: 'course008',
    title: 'Financial Literacy 101',
    description: 'Learn personal finance, budgeting, and investment strategies for beginners.',
    thumbnail: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400&h=250&fit=crop',
    category: 'Finance',
    level: 'Beginner',
    tags: ['finance', 'money', 'budgeting'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    duration: '2h 15m',
    instructor: 'Ms. Sarah Connor',
    enrolledCount: 1800,
    rating: 4.6,
    isPublished: true,
    lessons: [
      { title: 'Budgeting Basics', description: 'Tracking expenses and saving', duration: '30:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4' }
    ]
  },
  {
    _id: 'course009',
    title: 'Introduction to Psychology',
    description: 'A comprehensive guide to understanding human behavior and the human mind.',
    thumbnail: 'https://images.unsplash.com/photo-1517409240366-eb1dd5bd3341?w=400&h=250&fit=crop',
    category: 'Science',
    level: 'Beginner',
    tags: ['psychology', 'mind', 'science'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    duration: '4h 00m',
    instructor: 'Dr. Alan Grant',
    enrolledCount: 2200,
    rating: 4.9,
    isPublished: true,
    lessons: [
      { title: 'Cognitive Processes', description: 'How we think and learn', duration: '45:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4' },
      { title: 'Behavioral Psychology', description: 'Understanding actions', duration: '40:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' }
    ]
  },
  {
    _id: 'course010',
    title: 'Digital Marketing Fundamentals',
    description: 'Learn the core principles of digital marketing, SEO, and social media advertising.',
    thumbnail: 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?w=400&h=250&fit=crop',
    category: 'Business',
    level: 'Intermediate',
    tags: ['marketing', 'seo', 'business'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: '3h 45m',
    instructor: 'Mr. Tom Hanks',
    enrolledCount: 4500,
    rating: 4.5,
    isPublished: true,
    lessons: [
      { title: 'SEO Strategies', description: 'Ranking on Google', duration: '50:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' }
    ]
  },
  {
    _id: 'course011',
    title: 'Graphic Design Masterclass',
    description: 'Master Photoshop, Illustrator, and design theory for modern visual creation.',
    thumbnail: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&h=250&fit=crop',
    category: 'Arts',
    level: 'Intermediate',
    tags: ['design', 'photoshop', 'art'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: '6h 20m',
    instructor: 'Ms. Emily Blunt',
    enrolledCount: 3800,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Typography Essentials', description: 'Working with fonts', duration: '35:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' },
      { title: 'Color Psychology', description: 'Choosing the right palettes', duration: '40:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4' }
    ]
  },
  {
    _id: 'course012',
    title: 'Mobile App Development with Flutter',
    description: 'Build cross-platform mobile apps for iOS and Android using Flutter.',
    thumbnail: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=250&fit=crop',
    category: 'Technology',
    level: 'Intermediate',
    tags: ['flutter', 'mobile', 'coding'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    duration: '7h 10m',
    instructor: 'Mr. James Bond',
    enrolledCount: 5120,
    rating: 4.7,
    isPublished: true,
    lessons: [
      { title: 'Flutter Basics', description: 'Widgets and state', duration: '45:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' },
      { title: 'Building UIs', description: 'Advanced UI layouts', duration: '50:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4' }
    ]
  },
  {
    _id: 'course013',
    title: 'Data Science with Python',
    description: 'Learn data analysis, visualization, and machine learning using Python.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop',
    category: 'Technology',
    level: 'Advanced',
    tags: ['python', 'data', 'ai'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    duration: '8h 00m',
    instructor: 'Dr. Helen Mirren',
    enrolledCount: 4200,
    rating: 4.9,
    isPublished: true,
    lessons: [
      { title: 'Pandas & NumPy', description: 'Data manipulation', duration: '60:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4' }
    ]
  },
  {
    _id: 'course014',
    title: 'Public Speaking Confidence',
    description: 'Overcome the fear of public speaking and learn to deliver powerful presentations.',
    thumbnail: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&h=250&fit=crop',
    category: 'Business',
    level: 'Beginner',
    tags: ['speaking', 'communication', 'business'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    duration: '2h 50m',
    instructor: 'Mr. Morgan Freeman',
    enrolledCount: 2900,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Body Language', description: 'Using gestures effectively', duration: '30:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4' }
    ]
  },
  {
    _id: 'course015',
    title: 'Culinary Arts Basics',
    description: 'Learn essential cooking techniques from measuring ingredients to knife skills.',
    thumbnail: 'https://images.unsplash.com/photo-1556910103-1c02745a873c?w=400&h=250&fit=crop',
    category: 'Lifestyle',
    level: 'Beginner',
    tags: ['cooking', 'food', 'lifestyle'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '3h 20m',
    instructor: 'Chef Gordon',
    enrolledCount: 3300,
    rating: 4.7,
    isPublished: true,
    lessons: [
      { title: 'Knife Skills', description: 'Chopping and dicing safely', duration: '25:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
      { title: 'Sauce Making', description: 'Mother sauces basics', duration: '35:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' }
    ]
  },
  {
    _id: 'course016',
    title: 'Yoga and Mindfulness',
    description: 'A complete guide to daily yoga routines and mental mindfulness practices.',
    thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=250&fit=crop',
    category: 'Health',
    level: 'Beginner',
    tags: ['yoga', 'health', 'fitness'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: '4h 15m',
    instructor: 'Ms. Zoe Saldana',
    enrolledCount: 5600,
    rating: 4.9,
    isPublished: true,
    lessons: [
      { title: 'Morning Flow', description: 'Start your day right', duration: '20:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' }
    ]
  },
  {
    _id: 'course017',
    title: 'Blockchain Technology Explained',
    description: 'Understand the fundamentals of blockchain, crypto, and decentralized web.',
    thumbnail: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=400&h=250&fit=crop',
    category: 'Technology',
    level: 'Intermediate',
    tags: ['blockchain', 'crypto', 'tech'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    duration: '5h 00m',
    instructor: 'Mr. Satoshi',
    enrolledCount: 4100,
    rating: 4.6,
    isPublished: true,
    lessons: [
      { title: 'What is Blockchain', description: 'Introduction to ledgers', duration: '40:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4' },
      { title: 'Smart Contracts', description: 'Executing code on chain', duration: '50:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
    ]
  },
  {
    _id: 'course018',
    title: 'Creative Writing Workshop',
    description: 'Unlock your imagination and learn the key elements of writing compelling fiction.',
    thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead2708?w=400&h=250&fit=crop',
    category: 'Language',
    level: 'Intermediate',
    tags: ['writing', 'creative', 'language'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    duration: '3h 30m',
    instructor: 'Ms. J.K. Rowling',
    enrolledCount: 2750,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Character Development', description: 'Creating believable characters', duration: '30:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4' }
    ]
  },
  {
    _id: 'course019',
    title: 'Cybersecurity for Beginners',
    description: 'Learn how to protect yourself on the internet and basics of network security.',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=250&fit=crop',
    category: 'Technology',
    level: 'Beginner',
    tags: ['security', 'network', 'cyber'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
    duration: '4h 45m',
    instructor: 'Mr. Keanu Reeves',
    enrolledCount: 6200,
    rating: 4.7,
    isPublished: true,
    lessons: [
      { title: 'Password Security', description: 'Creating strong passwords', duration: '20:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4' },
      { title: 'Phishing Attacks', description: 'Identifying scams', duration: '35:00', order: 2, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4' }
    ]
  },
  {
    _id: 'course020',
    title: 'Music Production Basics',
    description: 'Start producing your own music using Digital Audio Workstations (DAWs).',
    thumbnail: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&h=250&fit=crop',
    category: 'Arts',
    level: 'Beginner',
    tags: ['music', 'production', 'audio'],
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '5h 15m',
    instructor: 'DJ Hans Zimmer',
    enrolledCount: 1950,
    rating: 4.8,
    isPublished: true,
    lessons: [
      { title: 'Introduction to DAWs', description: 'Overview of software', duration: '40:00', order: 1, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' }
    ]
  }
];

// GET /api/courses
router.get('/', async (req, res) => {
  try {
    if (Course) {
      let courses = await Course.find({ isPublished: true }).sort({ createdAt: -1 });
      if (courses.length === 0) courses = demoCourses;
      return res.json(courses);
    }
    res.json(demoCourses);
  } catch (err) {
    res.json(demoCourses);
  }
});

// GET /api/courses/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (Course) {
      const course = await Course.findById(id);
      if (course) return res.json(course);
    }
    const course = demoCourses.find(c => c._id === id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    const course = demoCourses.find(c => c._id === req.params.id);
    if (course) return res.json(course);
    res.status(404).json({ message: 'Course not found' });
  }
});

// POST /api/courses (Admin)
router.post('/', async (req, res) => {
  try {
    const courseData = req.body;
    if (Course) {
      const course = await Course.create(courseData);
      return res.status(201).json(course);
    }
    const newCourse = { ...courseData, _id: `course${Date.now()}`, createdAt: new Date() };
    demoCourses.push(newCourse);
    res.status(201).json(newCourse);
  } catch (err) {
    res.status(500).json({ message: 'Error creating course', error: err.message });
  }
});

// PUT /api/courses/:id
router.put('/:id', async (req, res) => {
  try {
    if (Course) {
      const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json(course);
    }
    const idx = demoCourses.findIndex(c => c._id === req.params.id);
    if (idx !== -1) {
      demoCourses[idx] = { ...demoCourses[idx], ...req.body };
      return res.json(demoCourses[idx]);
    }
    res.status(404).json({ message: 'Course not found' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/courses/:id
router.delete('/:id', async (req, res) => {
  try {
    if (Course) {
      await Course.findByIdAndDelete(req.params.id);
      return res.json({ message: 'Course deleted' });
    }
    const idx = demoCourses.findIndex(c => c._id === req.params.id);
    if (idx !== -1) demoCourses.splice(idx, 1);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
