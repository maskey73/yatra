const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    const email = 'maskey73@duck.com';
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('User already exists:', email);
      process.exit(0);
    }

    // Create user with hashed password
    const hashedPassword = await bcrypt.hash('TestPass123!', 10);
    
    const user = await User.create({
      name: 'Test User',
      email: email,
      password: hashedPassword,
      role: 'tourist',
      verified: true,
      available: true,
      phone: '9800000000'
    });

    console.log('User created successfully:', user.email);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

seedUser();
