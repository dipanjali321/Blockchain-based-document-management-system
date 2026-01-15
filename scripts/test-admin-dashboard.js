// Quick admin dashboard test without MetaMask
// Run this in browser console on http://localhost:3000

console.log('🔧 Setting up admin dashboard test...');

// Set admin wallet and role
localStorage.setItem('walletAddress', '0xTestAdmin12345678901234567890123456789012345678');
localStorage.setItem('userRole', 'admin');

// Mock wallet connection
localStorage.setItem('isConnected', 'true');

// Refresh to see admin dashboard
console.log('✅ Admin wallet set');
console.log('📊 Now you should see admin dashboard');
console.log('🔄 Refreshing page...');

window.location.reload();
