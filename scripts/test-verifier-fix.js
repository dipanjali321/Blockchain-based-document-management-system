// Quick fix to test verifier dashboard with pending documents
// Run this in browser console on localhost:3001

localStorage.setItem('walletAddress', '0xTestVerifier12345678901234567890123456789012345678');
localStorage.setItem('userRole', 'verifier');

// Refresh the page to see pending documents
window.location.reload();

console.log('✅ Test verifier wallet address set');
console.log('📄 Now you should see pending documents in verifier dashboard');
