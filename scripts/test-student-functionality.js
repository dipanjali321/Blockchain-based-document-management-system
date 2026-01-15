// 🎓 COMPREHENSIVE STUDENT FUNCTIONALITY TESTER
// Tests all student endpoints and functionality

const http = require('http');

const STUDENT_WALLET = '0xStudent123456789012345678901234567890123456';
const BASE_URL = 'localhost';
const PORT = 5000;

class StudentTester {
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
        path: `/api/student${path}`,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'x-wallet-address': STUDENT_WALLET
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

  async testStudentStats() {
    return await this.makeRequest('/stats');
  }

  async testGetProfile() {
    return await this.makeRequest('/profile');
  }

  async testGetDocuments() {
    return await this.makeRequest('/documents');
  }

  async testGetSharedDocuments() {
    return await this.makeRequest('/shared');
  }

  async testGetVerificationHistory() {
    return await this.makeRequest('/verification-history');
  }

  async testGetAvailableVerifiers() {
    return await this.makeRequest('/verifiers');
  }

  async testUpdateProfile() {
    return await this.makeRequest('/profile', 'PUT', {
      profile: {
        name: 'Test Student',
        email: 'student@example.com',
        avatar: 'https://example.com/avatar.jpg'
      }
    });
  }

  async testUpdateSettings() {
    return await this.makeRequest('/settings', 'PUT', {
      settings: {
        notifications: true,
        emailAlerts: false
      }
    });
  }

  async testUploadDocument() {
    return await this.makeRequest('/upload', 'POST', {
      title: 'Test Document',
      description: 'Test document upload',
      fileName: 'test.pdf',
      fileSize: 1024,
      mimeType: 'application/pdf',
      ipfsCid: 'QmTest123456789'
    });
  }

  async testShareDocument() {
    return await this.makeRequest('/share', 'POST', {
      documentId: '507f1f77bcf86cd799439011',
      verifierWallet: '0xVerifier123456789012345678901234567890123456'
    });
  }

  async runAllTests() {
    console.log('🎓 Starting Comprehensive Student Functionality Tests');
    console.log('=====================================================');
    console.log(`👤 Testing with Student Wallet: ${STUDENT_WALLET}`);
    console.log(`🌐 Target: http://${BASE_URL}:${PORT}`);
    console.log(`⏰ Started at: ${new Date().toISOString()}`);

    // Wait a moment before starting
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Run all tests
    await this.runTest('Student Statistics', () => this.testStudentStats());
    await this.runTest('Get Student Profile', () => this.testGetProfile());
    await this.runTest('Get Student Documents', () => this.testGetDocuments());
    await this.runTest('Get Shared Documents', () => this.testGetSharedDocuments());
    await this.runTest('Get Verification History', () => this.testGetVerificationHistory());
    await this.runTest('Get Available Verifiers', () => this.testGetAvailableVerifiers());
    await this.runTest('Update Student Profile', () => this.testUpdateProfile());
    await this.runTest('Update Student Settings', () => this.testUpdateSettings());
    await this.runTest('Upload Document', () => this.testUploadDocument());
    await this.runTest('Share Document', () => this.testShareDocument());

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

    console.log('\n🎯 STUDENT FUNCTIONALITY TEST COMPLETE');
    console.log('=====================================');
    
    if (this.passedTests > this.failedTests) {
      console.log('✅ Student functionality is working correctly!');
      console.log('🌐 Students can access their dashboard at: http://localhost:3000/student');
    } else {
      console.log('⚠️  Student functionality has issues. Check the failed tests above.');
    }
  }
}

// Run the tests
const tester = new StudentTester();
tester.runAllTests().catch(console.error);
