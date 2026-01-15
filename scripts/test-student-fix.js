// Quick fix to test student dashboard with documents
// Run this in browser console on localhost:3001

localStorage.setItem('walletAddress', '0xf6407bc5152c23e5e3e31c84003e6b85f74f1039');
localStorage.setItem('userRole', 'student');

// Refresh the page to see documents
window.location.reload();

console.log('✅ Test wallet address set for student dashboard');
console.log('📄 Now you should see documents in the dashboard');
