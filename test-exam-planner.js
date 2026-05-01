const mongoose = require('mongoose');
const ExamResult = require('./models/ExamResult');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/inclusivelearn').then(async () => {
    let u = await User.findOne({ email: 'testplanner@example.com' });
    if (!u) {
       console.log('User not found');
       process.exit(1);
    }
    
    await ExamResult.create({
        userId: u._id,
        courseId: "course123",
        examId: new mongoose.Types.ObjectId(),
        score: 50,
        totalScore: 100,
        answers: [],
        recommendedTopics: ["Machine Learning", "Neural Networks"]
    });
    console.log("Created exam result");
    process.exit(0);
});
