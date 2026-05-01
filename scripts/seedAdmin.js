require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/inclusivelearn';

async function seedAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'admin@learnweb.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('⚠️ Admin already exists. Updating password...');
      existingAdmin.password = 'Admin@123';
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('✅ Admin updated successfully.');
    } else {
      const admin = new User({
        name: 'Master Admin',
        email: adminEmail,
        password: 'Admin@123',
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Master Admin created successfully.');
    }

    console.log('\n--- Credentials ---');
    console.log('Email: admin@learnweb.com');
    console.log('Password: Admin@123');
    console.log('-------------------\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding admin:', err.message);
    process.exit(1);
  }
}

seedAdmin();
