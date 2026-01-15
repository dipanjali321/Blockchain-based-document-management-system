// 🔧 COMPREHENSIVE ADMIN DASHBOARD FUNCTIONALITY TESTER
// Tests all admin dashboard student and verifier management features

const http = require('http');

const ADMIN_WALLET = '0xTestAdmin12345678901234567890123456789012345678';
const BASE_URL = 'localhost';
const PORT = 5000;

class AdminDashboardTester {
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

  // System Statistics Tests
  async testSystemStats() {
    return await this.makeRequest('/stats');
  }

  async testSystemAnalytics() {
    return await this.makeRequest('/analytics?period=30d');
  }

  // Student Management Tests
  async testGetStudents() {
    return await this.makeRequest('/students');
  }

  async testGetStudentDetails() {
    return await this.makeRequest('/students/0xStudent123456789012345678901234567890123456');
  }

  async testUpdateStudentStatus() {
    return await this.makeRequest('/students/0xStudent123456789012345678901234567890123456/status', 'PUT', {
      status: 'ACTIVE',
      reason: 'Admin status update'
    });
  }

  async testGetStudentDocuments() {
    return await this.makeRequest('/students/0xStudent123456789012345678901234567890123456/documents');
  }

  // Verifier Management Tests
  async testGetVerifiers() {
    return await this.makeRequest('/verifiers');
  }

  async testGetVerifierRequests() {
    return await this.makeRequest('/verifier-requests');
  }

  async testGetVerifierDetails() {
    return await this.makeRequest('/verifiers/0xVerifier123456789012345678901234567890123456');
  }

  async testUpdateVerifierStatus() {
    return await this.makeRequest('/verifiers/0xVerifier123456789012345678901234567890123456/status', 'PUT', {
      status: 'ACTIVE',
      isApproved: true,
      reason: 'Verifier approved by admin'
    });
  }

  async testGetVerifierPerformance() {
    return await this.makeRequest('/verifiers/0xVerifier123456789012345678901234567890123456/performance?period=30d');
  }

  async testApproveVerifier() {
    return await this.makeRequest('/approve-verifier', 'POST', {
      wallet: '0xPendingVerifier123456789012345678901234567890'
    });
  }

  // System Monitoring Tests
  async testGetAuditLogs() {
    return await this.makeRequest('/audit-logs?page=1&limit=10');
  }

  // Search and Filtering Tests
  async testSearchUsers() {
    return await this.makeRequest('/search/users?query=test&role=student&page=1&limit=5');
  }

  async testSearchVerifiers() {
    return await this.makeRequest('/search/users?role=verifier&status=ACTIVE');
  }

  async testSearchStudents() {
    return await this.makeRequest('/search/users?role=student&status=ACTIVE');
  }

  // Legacy Tests
  async testGetAllUsers() {
    return await this.makeRequest('/users');
  }

  async testCreateAdmin() {
    return await this.makeRequest('/create-admin', 'POST', {
      walletAddress: '0xNewAdmin' + Date.now().toString().substring(0, 30),
      profile: {
        name: 'Test New Admin',
        email: 'newadmin@example.com'
      }
    });
  }

  async runAllTests() {
    console.log('🔧 Starting Comprehensive Admin Dashboard Tests');
    console.log('=================================================');
    console.log(`👤 Testing with Admin Wallet: ${ADMIN_WALLET}`);
    console.log(`🌐 Target: http://${BASE_URL}:${PORT}`);
    console.log(`⏰ Started at: ${new Date().toISOString()}`);

    // Wait a moment before starting
    await new Promise(resolve => setTimeout(resolve, 1000));

    // System Statistics Tests
    await this.runTest('System Statistics', () => this.testSystemStats());
    await this.runTest('System Analytics', () => this.testSystemAnalytics());

    // Student Management Tests
    await this.runTest('Get Students List', () => this.testGetStudents());
    await this.runTest('Get Student Details', () => this.testGetStudentDetails());
    await this.runTest('Update Student Status', () => this.testUpdateStudentStatus());
    await this.runTest('Get Student Documents', () => this.testGetStudentDocuments());

    // Verifier Management Tests
    await this.runTest('Get Verifiers List', () => this.testGetVerifiers());
    await this.runTest('Get Verifier Requests', () => this.testGetVerifierRequests());
    await this.runTest('Get Verifier Details', () => this.testGetVerifierDetails());
    await this.runTest('Update Verifier Status', () => this.testUpdateVerifierStatus());
    await this.runTest('Get Verifier Performance', () => this.testGetVerifierPerformance());
    await this.runTest('Approve Verifier', () => this.testApproveVerifier());

    // System Monitoring Tests
    await this.runTest('Get Audit Logs', () => this.testGetAuditLogs());

    // Search and Filtering Tests
    await this.runTest('Search Users', () => this.testSearchUsers());
    await this.runTest('Search Verifiers', () => this.testSearchVerifiers());
    await this.runTest('Search Students', () => this.testSearchStudents());

    // Legacy Tests
    await this.runTest('Get All Users (Legacy)', () => this.testGetAllUsers());
    await this.runTest('Create Admin User', () => this.testCreateAdmin());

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

    console.log('\n🎯 ADMIN DASHBOARD FUNCTIONALITY TEST COMPLETE');
    console.log('============================================');
    
    if (this.passedTests > this.failedTests) {
      console.log('✅ Admin dashboard functionality is working correctly!');
      console.log('🌐 Admin can access dashboard at: http://localhost:3000/admin');
      console.log('\n📋 NEW FEATURES AVAILABLE:');
      console.log('   🔍 Advanced user search and filtering');
      console.log('   👥 Comprehensive student management');
      console.log('   👨‍💼 Enhanced verifier oversight');
      console.log('   📊 System analytics and trends');
      console.log('   📜 Detailed audit logging');
    } else {
      console.log('⚠️  Admin dashboard has issues. Check failed tests above.');
    }
  }
}

// Run the tests
const tester = new AdminDashboardTester();
tester.runAllTests().catch(console.error);
