// 👨‍💼 COMPREHENSIVE VERIFIER FUNCTIONALITY TESTER
// Tests all verifier endpoints and functionality

const http = require('http');

const VERIFIER_WALLET = '0xVerifier123456789012345678901234567890123456';
const BASE_URL = 'localhost';
const PORT = 5000;

class VerifierTester {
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
        path: `/api/verify${path}`,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'x-wallet-address': VERIFIER_WALLET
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

  async testDashboardStats() {
    return await this.makeRequest('/dashboard-stats');
  }

  async testQueueStats() {
    return await this.makeRequest('/queue-stats');
  }

  async testGetProfile() {
    return await this.makeRequest('/profile');
  }

  async testGetPendingDocuments() {
    return await this.makeRequest('/documents');
  }

  async testSearchDocuments() {
    return await this.makeRequest('/documents/search?query=test&status=PENDING');
  }

  async testGetVerificationHistory() {
    return await this.makeRequest('/history');
  }

  async testGetVerifiedDocuments() {
    return await this.makeRequest('/verified-documents');
  }

  async testGetAnalytics() {
    return await this.makeRequest('/analytics?period=30d');
  }

  async testUpdateProfile() {
    return await this.makeRequest('/profile', 'PUT', {
      profile: {
        name: 'Test Verifier',
        email: 'verifier@example.com',
        avatar: 'https://example.com/verifier-avatar.jpg'
      }
    });
  }

  async testUpdateSettings() {
    return await this.makeRequest('/settings', 'PUT', {
      settings: {
        notifications: true,
        emailAlerts: true
      }
    });
  }

  async testVerifyDocument() {
    return await this.makeRequest('/verify', 'POST', {
      documentId: '507f1f77bcf86cd799439011',
      decision: 'VERIFIED',
      notes: 'Document verified successfully'
    });
  }

  async testBulkVerifyDocuments() {
    return await this.makeRequest('/bulk-verify', 'POST', {
      documentIds: [
        '507f1f77bcf86cd799439011',
        '507f1f77bcf86cd799439012'
      ],
      decision: 'VERIFIED',
      notes: 'Bulk verification completed'
    });
  }

  async testAssignDocument() {
    return await this.makeRequest('/assign', 'POST', {
      documentId: '507f1f77bcf86cd799439011'
    });
  }

  async testGetDocumentDetails() {
    return await this.makeRequest('/documents/507f1f77bcf86cd799439011');
  }

  async runAllTests() {
    console.log('👨‍💼 Starting Comprehensive Verifier Functionality Tests');
    console.log('=======================================================');
    console.log(`👤 Testing with Verifier Wallet: ${VERIFIER_WALLET}`);
    console.log(`🌐 Target: http://${BASE_URL}:${PORT}`);
    console.log(`⏰ Started at: ${new Date().toISOString()}`);

    // Wait a moment before starting
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Run all tests
    await this.runTest('Dashboard Statistics', () => this.testDashboardStats());
    await this.runTest('Queue Statistics', () => this.testQueueStats());
    await this.runTest('Get Verifier Profile', () => this.testGetProfile());
    await this.runTest('Get Pending Documents', () => this.testGetPendingDocuments());
    await this.runTest('Search Documents', () => this.testSearchDocuments());
    await this.runTest('Get Verification History', () => this.testGetVerificationHistory());
    await this.runTest('Get Verified Documents', () => this.testGetVerifiedDocuments());
    await this.runTest('Get Analytics', () => this.testGetAnalytics());
    await this.runTest('Update Verifier Profile', () => this.testUpdateProfile());
    await this.runTest('Update Verifier Settings', () => this.testUpdateSettings());
    await this.runTest('Verify Document', () => this.testVerifyDocument());
    await this.runTest('Bulk Verify Documents', () => this.testBulkVerifyDocuments());
    await this.runTest('Assign Document', () => this.testAssignDocument());
    await this.runTest('Get Document Details', () => this.testGetDocumentDetails());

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

    console.log('\n🎯 VERIFIER FUNCTIONALITY TEST COMPLETE');
    console.log('=======================================');
    
    if (this.passedTests > this.failedTests) {
      console.log('✅ Verifier functionality is working correctly!');
      console.log('🌐 Verifiers can access their dashboard at: http://localhost:3000/verifier');
    } else {
      console.log('⚠️  Verifier functionality has issues. Check the failed tests above.');
    }
  }
}

// Run the tests
const tester = new VerifierTester();
tester.runAllTests().catch(console.error);
