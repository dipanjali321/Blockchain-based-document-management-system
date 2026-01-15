const mongoose = require('mongoose');
const User = require('./models/User');
const AuditLog = require('./models/AuditLog');

async function createAdminUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/blockchain-docs');
    console.log('🔗 Connected to MongoDB');

    // Admin wallet address (you can change this)
    const adminWallet = '0xTestAdmin12345678901234567890123456789012345678';
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ 
      walletAddress: adminWallet.toLowerCase() 
    });

    if (existingAdmin) {
      console.log('👤 Admin user already exists');
      console.log('Wallet:', existingAdmin.walletAddress);
      console.log('Role:', existingAdmin.role);
      console.log('Status:', existingAdmin.status);
      
      // Update to admin if not already
      if (existingAdmin.role !== 'admin') {
        await User.findOneAndUpdate(
          { walletAddress: adminWallet.toLowerCase() },
          { 
            role: 'admin', 
            status: 'ACTIVE',
            isApproved: true,
            isActive: true
          }
        );
        console.log('✅ Updated existing user to admin');
      }
    } else {
      // Create new admin user
      const admin = new User({
        walletAddress: adminWallet.toLowerCase(),
        role: 'admin',
        status: 'ACTIVE',
        isActive: true,
        isApproved: true,
        profile: {
          name: 'System Administrator',
          email: 'admin@blockchain-docs.com',
          department: 'System Administration'
        }
      });

      await admin.save();
      console.log('✅ Admin user created successfully');
    }

    // Log admin creation
    await AuditLog.create({
      user: adminWallet.toLowerCase(),
      action: 'ADMIN_CREATED',
      resource: 'system',
      details: {
        adminWallet: adminWallet,
        timestamp: new Date(),
        setupType: 'AUTOMATED_ADMIN_SETUP'
      }
    });

    console.log('\n🎯 ADMIN ACCESS SETUP COMPLETE');
    console.log('=====================================');
    console.log('📧 Admin Wallet:', adminWallet);
    console.log('🔑 Role: admin');
    console.log('🛡️ Status: ACTIVE');
    console.log('✅ Approved: true');
    console.log('\n🌐 You can now access admin functionality at:');
    console.log('   http://localhost:3000/admin');
    console.log('\n🧪 To test admin API endpoints, run:');
    console.log('   node test-admin-api.js');
    console.log('\n🔧 To set up browser admin access, run:');
    console.log('   Copy and paste the contents of admin-permission-setup.js in browser console');

  } catch (error) {
    console.error('❌ Error setting up admin access:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the setup
createAdminUser();
