// Test admin API endpoints
const http = require('http');

const testAdminAPI = () => {
  console.log('🧪 Testing Admin API Endpoints...\n');

  // Test 1: System Stats
  const testSystemStats = () => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/system-stats',
      method: 'GET',
      headers: { 'x-wallet-address': '0xTestAdmin12345678901234567890123456789012345678' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log('📊 System Stats Response:');
        console.log('Status:', res.statusCode);
        console.log('Data:', data);
        console.log('---\n');
      });
    });

    req.on('error', (e) => console.error('❌ System Stats Error:', e));
    req.end();
  };

  // Test 2: Get Students
  const testGetStudents = () => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/students',
      method: 'GET',
      headers: { 'x-wallet-address': '0xTestAdmin12345678901234567890123456789012345678' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log('👨‍🎓 Get Students Response:');
        console.log('Status:', res.statusCode);
        console.log('Data:', data);
        console.log('---\n');
      });
    });

    req.on('error', (e) => console.error('❌ Get Students Error:', e));
    req.end();
  };

  // Test 3: Get Verifiers
  const testGetVerifiers = () => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/verifiers',
      method: 'GET',
      headers: { 'x-wallet-address': '0xTestAdmin12345678901234567890123456789012345678' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log('👨‍💼 Get Verifiers Response:');
        console.log('Status:', res.statusCode);
        console.log('Data:', data);
        console.log('---\n');
      });
    });

    req.on('error', (e) => console.error('❌ Get Verifiers Error:', e));
    req.end();
  };

  // Test 4: Get Verifier Requests
  const testVerifierRequests = () => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/verifier-requests',
      method: 'GET',
      headers: { 'x-wallet-address': '0xTestAdmin12345678901234567890123456789012345678' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log('🔍 Get Verifier Requests Response:');
        console.log('Status:', res.statusCode);
        console.log('Data:', data);
        console.log('---\n');
      });
    });

    req.on('error', (e) => console.error('❌ Get Verifier Requests Error:', e));
    req.end();
  };

  // Run all tests
  setTimeout(() => testSystemStats(), 1000);
  setTimeout(() => testGetStudents(), 2000);
  setTimeout(() => testGetVerifiers(), 3000);
  setTimeout(() => testVerifierRequests(), 4000);
};

// Run tests
testAdminAPI();

console.log('✅ Admin API Test Script Ready');
console.log('📝 Make sure backend is running on localhost:5000');
