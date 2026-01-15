const axios = require('axios');

async function testAPI() {
  try {
    console.log('🧪 Testing /api/verify/documents endpoint...');
    
    const response = await axios.get('http://localhost:5000/api/verify/documents', {
      headers: {
        'x-wallet-address': '0xTestVerifier12345678901234567890123456789012345678'
      }
    });
    
    console.log('✅ Success! Response:', response.data);
    console.log(`📄 Found ${response.data.documents?.length || 0} pending documents`);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testAPI();
