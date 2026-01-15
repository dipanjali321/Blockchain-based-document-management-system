const mongoose = require('mongoose');
const User = require('./models/User');

async function createTestUser() {
  try {
    await mongoose.connect('mongodb://localhost:27017/blockchain-docs');
    
    // Create test verifier user
    const testUser = new User({
      walletAddress: '0x1234567890123456789012345678901234',
      role: 'verifier',
      isActive: true,
      isApproved: true // Set to true for testing
    });
    
    await testUser.save();
    console.log('Test verifier user created successfully');
    
    // Create test student user
    const testStudent = new User({
      walletAddress: '0x9876543210987654321098765432109876',
      role: 'student',
      isActive: true,
      isApproved: true
    });
    
    await testStudent.save();
    console.log('Test student user created successfully');
    
  } catch (error) {
    console.error('Error creating test users:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createTestUser();
