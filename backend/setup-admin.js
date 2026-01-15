const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function setupAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blockchain-docs');
    console.log('Connected to MongoDB');

    // Create or update admin user
    const adminWallet = '0x1234567890123456789012345678901234567890'; // Replace with actual admin wallet
    
    const existingAdmin = await User.findOne({ 
      walletAddress: adminWallet.toLowerCase() 
    });

    if (existingAdmin) {
      // Update existing user to admin
      await User.findOneAndUpdate(
        { walletAddress: adminWallet.toLowerCase() },
        { 
          role: 'admin', 
          status: 'ACTIVE',
          isApproved: true
        }
      );
      console.log('✅ Existing user updated to admin:', adminWallet);
    } else {
      // Create new admin user
      const admin = new User({
        walletAddress: adminWallet.toLowerCase(),
        role: 'admin',
        status: 'ACTIVE',
        isApproved: true,
        profile: {
          name: 'System Administrator',
          email: 'admin@blockchain-docs.com'
        }
      });
      
      await admin.save();
      console.log('✅ New admin user created:', adminWallet);
    }

    console.log('\n🎉 Admin setup complete!');
    console.log('📝 Admin wallet:', adminWallet);
    console.log('🔐 Role: admin');
    console.log('✅ Status: ACTIVE');
    console.log('🔓 Access: Full administrator privileges');

  } catch (error) {
    console.error('❌ Setup failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📊 Disconnected from MongoDB');
  }
}

// Run setup
setupAdmin();
