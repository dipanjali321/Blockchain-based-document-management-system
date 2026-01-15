// 🌐 BROWSER ADMIN ACCESS SETUP
// Run this in your browser console on http://localhost:3000

(function setupAdminAccess() {
  console.log('🔧 Setting up admin access in browser...');
  
  // Admin configuration
  const adminConfig = {
    walletAddress: '0xTestAdmin12345678901234567890123456789012345678',
    role: 'admin',
    name: 'System Administrator',
    email: 'admin@blockchain-docs.com'
  };

  // Clear existing data
  localStorage.clear();
  sessionStorage.clear();

  // Set admin authentication data
  localStorage.setItem('walletAddress', adminConfig.walletAddress);
  localStorage.setItem('userRole', adminConfig.role);
  localStorage.setItem('isConnected', 'true');
  localStorage.setItem('authToken', 'admin-token-' + Date.now());
  
  // Set admin profile
  const userProfile = {
    name: adminConfig.name,
    email: adminConfig.email,
    role: adminConfig.role,
    walletAddress: adminConfig.walletAddress,
    permissions: [
      'MANAGE_USERS',
      'APPROVE_VERIFIERS', 
      'VIEW_AUDIT_LOGS',
      'SYSTEM_ADMIN',
      'MANAGE_DOCUMENTS',
      'VIEW_SYSTEM_STATS'
    ],
    isActive: true,
    isApproved: true
  };
  
  localStorage.setItem('userProfile', JSON.stringify(userProfile));
  
  // Set admin permissions
  const adminPermissions = {
    canManageUsers: true,
    canApproveVerifiers: true,
    canRemoveStudents: true,
    canDisableVerifiers: true,
    canViewAuditLogs: true,
    canViewSystemStats: true,
    canManageSystem: true,
    canManageDocuments: true
  };
  
  localStorage.setItem('adminPermissions', JSON.stringify(adminPermissions));
  
  console.log('✅ Admin access configured successfully!');
  console.log('👤 Admin Wallet:', adminConfig.walletAddress);
  console.log('🔑 Role:', adminConfig.role);
  console.log('🛡️ Permissions: Full admin access');
  
  // Test admin API access
  async function testAdminAccess() {
    console.log('\n🧪 Testing admin API access...');
    
    try {
      const response = await fetch('/api/admin/system-stats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-wallet-address': adminConfig.walletAddress
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Admin API access successful!');
        console.log('📊 System stats:', data);
      } else {
        console.log('❌ Admin API access failed:', response.status, response.statusText);
      }
    } catch (error) {
      console.log('❌ Error testing admin access:', error.message);
    }
  }
  
  // Auto-test after a short delay
  setTimeout(testAdminAccess, 1000);
  
  // Provide navigation instructions
  console.log('\n🌐 ADMIN DASHBOARD ACCESS:');
  console.log('============================');
  console.log('1. Navigate to: http://localhost:3000');
  console.log('2. Look for Admin Dashboard link');
  console.log('3. Or go directly to: http://localhost:3000/admin');
  console.log('4. You should have full admin access');
  
  // Create a helper function to check admin status
  window.checkAdminStatus = function() {
    const wallet = localStorage.getItem('walletAddress');
    const role = localStorage.getItem('userRole');
    const permissions = JSON.parse(localStorage.getItem('adminPermissions') || '{}');
    
    console.log('🔍 Current Admin Status:');
    console.log('   Wallet:', wallet);
    console.log('   Role:', role);
    console.log('   Permissions:', permissions);
    console.log('   Connected:', localStorage.getItem('isConnected'));
    
    return { wallet, role, permissions };
  };
  
  // Create a function to navigate to admin dashboard
  window.goToAdmin = function() {
    window.location.href = '/admin';
  };
  
  console.log('\n🛠️ HELPER FUNCTIONS CREATED:');
  console.log('   checkAdminStatus() - Check current admin status');
  console.log('   goToAdmin() - Navigate to admin dashboard');
  
  console.log('\n🔄 Refreshing page to apply admin permissions...');
  
  // Refresh page after showing all info
  setTimeout(() => {
    window.location.reload();
  }, 3000);
  
})();
