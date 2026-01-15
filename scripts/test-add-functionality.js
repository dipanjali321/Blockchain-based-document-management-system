const axios = require('axios');

// Test the new add student and verifier functionality
const API_BASE_URL = 'http://localhost:5000/api';

async function testAddFunctionality() {
  try {
    console.log('🧪 Testing Add Student and Add Verifier functionality...\n');

    // First, let's set up a test admin wallet address in headers
    const adminWallet = '0x1234567890123456789012345678901234567890';
    
    const api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        'x-wallet-address': adminWallet
      }
    });

    // Test 1: Add a student
    console.log('📝 Test 1: Adding a student...');
    try {
      const studentResponse = await api.post('/admin/add-student', {
        walletAddress: '0xStudent12345678901234567890123456789012345678',
        name: 'Test Student',
        email: 'student@test.com'
      });
      
      if (studentResponse.data.success) {
        console.log('✅ Student added successfully!');
        console.log('   Student details:', studentResponse.data.student);
      } else {
        console.log('❌ Failed to add student');
      }
    } catch (error) {
      console.log('❌ Error adding student:', error.response?.data?.message || error.message);
    }

    console.log('\n');

    // Test 2: Add a verifier
    console.log('📝 Test 2: Adding a verifier...');
    try {
      const verifierResponse = await api.post('/admin/add-verifier', {
        walletAddress: '0xVerifier12345678901234567890123456789012345678',
        name: 'Test Verifier',
        email: 'verifier@test.com',
        organization: 'Test Organization'
      });
      
      if (verifierResponse.data.success) {
        console.log('✅ Verifier added successfully!');
        console.log('   Verifier details:', verifierResponse.data.verifier);
      } else {
        console.log('❌ Failed to add verifier');
      }
    } catch (error) {
      console.log('❌ Error adding verifier:', error.response?.data?.message || error.message);
    }

    console.log('\n');

    // Test 3: Check system stats to verify the additions
    console.log('📊 Test 3: Checking system stats...');
    try {
      const statsResponse = await api.get('/admin/stats');
      
      if (statsResponse.data.success) {
        const stats = statsResponse.data.stats;
        console.log('✅ System stats retrieved successfully!');
        console.log('   Total users:', stats.totalUsers);
        console.log('   Students:', stats.students);
        console.log('   Verifiers:', stats.verifiers);
        console.log('   Pending verifiers:', stats.pendingVerifiers);
      } else {
        console.log('❌ Failed to get system stats');
      }
    } catch (error) {
      console.log('❌ Error getting stats:', error.response?.data?.message || error.message);
    }

    console.log('\n🎉 Testing completed!');

  } catch (error) {
    console.error('💥 Test setup error:', error.message);
  }
}

// Run the test
testAddFunctionality();
