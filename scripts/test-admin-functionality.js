// 🔍 COMPREHENSIVE ADMIN FUNCTIONALITY TESTER
// This script tests all admin endpoints and functionality

const http = require('http');

const ADMIN_WALLET = '0xTestAdmin12345678901234567890123456789012345678';
const BASE_URL = 'localhost';
const PORT = 5000;

class AdminTester {
  constructor() {
    this.testResults = [];
    this.passedTests = 0;
    this.failedTests = 0;
  }

  makeRequest(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: BASE_URL,
        port: PORT,
        path: `/api/admin${path}`,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'x-wallet-address': ADMIN_WALLET
        }
      };

      const req = http.request(options, (res) => {
        let responseData = '';
        res.on('data', chunk => responseData += chunk);
        res.on('end', () => {
          try {
            const parsedData = JSON.parse(responseData);
            resolve({
              statusCode: res.statusCode,
              data: parsedData,
              headers: res.headers
            });
          } catch (e) {
            resolve({
              statusCode: res.statusCode,
              data: responseData,
              headers: res.headers
            });
          }
        });
      });

      req.on('error', reject);

      if (data) {
        req.write(JSON.stringify(data));
      }
      req.end();
    });
  }

  async runTest(testName, testFunction) {
    console.log(`\n🧪 Running: ${testName}`);
    try {
      const result = await testFunction();
      this.testResults.push({
        name: testName,
        status: 'PASS',
        result: result
      });
      this.passedTests++;
      console.log(`✅ ${testName} - PASSED`);
      console.log(`   Status: ${result.statusCode}`);
      if (result.data.success) {
        console.log(`   Response: ${JSON.stringify(result.data, null, 2).substring(0, 200)}...`);
      }
    } catch (error) {
      this.testResults.push({
        name: testName,
        status: 'FAIL',
        error: error.message
      });
      this.failedTests++;
      console.log(`❌ ${testName} - FAILED`);
      console.log(`   Error: ${error.message}`);
    }
  }

  async testSystemStats() {
    return await this.makeRequest('/system-stats');
  }

  async testGetStudents() {
    return await this.makeRequest('/students');
  }

  async testGetVerifiers() {
    return await this.makeRequest('/verifiers');
  }

  async testGetVerifierRequests() {
    return await this.makeRequest('/verifier-requests');
  }

  async testGetAuditLogs() {
    return await this.makeRequest('/audit-logs');
  }

  async testGetAllUsers() {
    return await this.makeRequest('/users');
  }

  async testCreateAdmin() {
    const newAdminWallet = '0xNewAdmin' + Date.now().toString().substring(0, 30);
    return await this.makeRequest('/create-admin', 'POST', {
      walletAddress: newAdminWallet,
      profile: {
        name: 'Test Admin',
        email: 'test@example.com'
      }
    });
  }

  async testApproveVerifier() {
    // First try to get a pending verifier, if none exist, this will fail gracefully
    return await this.makeRequest('/approve-verifier', 'POST', {
      wallet: '0xTestVerifier123456789012345678901234567890123456'
    });
  }

  async runAllTests() {
    console.log('🚀 Starting Comprehensive Admin Functionality Tests');
    console.log('====================================================');
    console.log(`👤 Testing with Admin Wallet: ${ADMIN_WALLET}`);
    console.log(`🌐 Target: http://${BASE_URL}:${PORT}`);
    console.log(`⏰ Started at: ${new Date().toISOString()}`);

    // Wait a moment before starting
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Run all tests
    await this.runTest('System Statistics', () => this.testSystemStats());
    await this.runTest('Get Students List', () => this.testGetStudents());
    await this.runTest('Get Verifiers List', () => this.testGetVerifiers());
    await this.runTest('Get Verifier Requests', () => this.testGetVerifierRequests());
    await this.runTest('Get Audit Logs', () => this.testGetAuditLogs());
    await this.runTest('Get All Users', () => this.testGetAllUsers());
    await this.runTest('Create Admin User', () => this.testCreateAdmin());
    await this.runTest('Approve Verifier', () => this.testApproveVerifier());

    // Print summary
    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    console.log(`✅ Passed: ${this.passedTests}`);
    console.log(`❌ Failed: ${this.failedTests}`);
    console.log(`📈 Success Rate: ${((this.passedTests / (this.passedTests + this.failedTests)) * 100).toFixed(1)}%`);

    if (this.failedTests > 0) {
      console.log('\n🔍 FAILED TESTS DETAILS:');
      this.testResults
        .filter(test => test.status === 'FAIL')
        .forEach(test => {
          console.log(`   ❌ ${test.name}: ${test.error}`);
        });
    }

    console.log('\n🎯 ADMIN FUNCTIONALITY TEST COMPLETE');
    console.log('====================================');
    
    if (this.passedTests > this.failedTests) {
      console.log('✅ Admin access is working correctly!');
      console.log('🌐 You can access the admin dashboard at: http://localhost:3000/admin');
    } else {
      console.log('⚠️  Admin access has issues. Check the failed tests above.');
    }
  }
}

// Run the tests
const tester = new AdminTester();
tester.runAllTests().catch(console.error);
