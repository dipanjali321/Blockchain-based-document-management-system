// Quick fix to test admin dashboard
// Run this in browser console on localhost:3001

localStorage.setItem('walletAddress', '0xTestAdmin12345678901234567890123456789012345678');
localStorage.setItem('userRole', 'admin');

// Refresh the page to see admin dashboard
window.location.reload();

console.log('✅ Test admin wallet address set');
console.log('📄 Now you should see admin dashboard with system stats');
