// 🔐 ADMIN DASHBOARD PERMISSION SETUP
// Run this in browser console on http://localhost:3000

console.log('🔧 Setting up admin permissions...');

// 1️⃣ Set admin wallet and role
localStorage.setItem('walletAddress', '0xTestAdmin12345678901234567890123456789012345678');
localStorage.setItem('userRole', 'admin');

// 2️⃣ Set connection status
localStorage.setItem('isConnected', 'true');

// 3️⃣ Set admin permissions
localStorage.setItem('adminPermissions', JSON.stringify({
  canManageUsers: true,
  canApproveVerifiers: true,
  canRemoveStudents: true,
  canDisableVerifiers: true,
  canViewAuditLogs: true,
  canViewSystemStats: true
}));

// 4️⃣ Set authentication token
localStorage.setItem('authToken', 'admin-token-' + Date.now());

// 5️⃣ Set user profile
localStorage.setItem('userProfile', JSON.stringify({
  name: 'System Administrator',
  email: 'admin@blockchain-docs.com',
  role: 'admin',
  walletAddress: '0xTestAdmin12345678901234567890123456789012345678',
  permissions: ['MANAGE_USERS', 'APPROVE_VERIFIERS', 'VIEW_AUDIT_LOGS', 'SYSTEM_ADMIN']
}));

console.log('✅ Admin permissions granted');
console.log('👤 Admin wallet: 0xTestAdmin12345678901234567890123456789012345678');
console.log('🔑 Role: admin');
console.log('🛡️ Permissions: Full admin access');
console.log('🔄 Refreshing page to apply permissions...');

// Refresh to apply permissions
window.location.reload();
