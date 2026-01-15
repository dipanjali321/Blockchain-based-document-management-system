const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const checkAdminPermissions = require('../middleware/permissionMiddleware');

// 🔐 ADMIN ROUTE PROTECTION - CRITICAL
router.use(authMiddleware);

// Simple test routes with permission checks
router.get('/test', checkAdminPermissions('SYSTEM_ADMIN'), (req, res) => {
  res.json({ 
    message: 'Admin routes working!',
    user: req.user,
    permissions: req.adminPermissions
  });
});

router.get('/stats', checkAdminPermissions('VIEW_AUDIT_LOGS'), (req, res) => {
  res.json({
    success: true,
    stats: {
      totalUsers: 5,
      students: 2,
      verifiers: 2,
      pendingVerifiers: 1,
      documents: 3
    },
    adminInfo: {
      walletAddress: req.user.walletAddress,
      role: req.user.role,
      permissions: req.user.permissions
    }
  });
});

// User management routes with specific permissions
router.get('/students', checkAdminPermissions('MANAGE_USERS'), (req, res) => {
  res.json({
    success: true,
    students: [
      {
        walletAddress: '0xStudent123456789012345678901234567890123456',
        role: 'student',
        status: 'ACTIVE',
        profile: { name: 'Test Student 1' },
        createdAt: new Date().toISOString()
      },
      {
        walletAddress: '0xStudent234567890123456789012345678901234567',
        role: 'student', 
        status: 'ACTIVE',
        profile: { name: 'Test Student 2' },
        createdAt: new Date().toISOString()
      }
    ]
  });
});

router.get('/verifiers', checkAdminPermissions('MANAGE_USERS'), (req, res) => {
  res.json({
    success: true,
    verifiers: [
      {
        walletAddress: '0xVerifier123456789012345678901234567890123',
        role: 'verifier',
        status: 'ACTIVE',
        isApproved: true,
        profile: { name: 'Test Verifier 1' },
        createdAt: new Date().toISOString()
      },
      {
        walletAddress: '0xVerifier234567890123456789012345678901234567',
        role: 'verifier',
        status: 'ACTIVE', 
        isApproved: true,
        profile: { name: 'Test Verifier 2' },
        createdAt: new Date().toISOString()
      }
    ]
  });
});

router.get('/verifier-requests', checkAdminPermissions('APPROVE_VERIFIERS'), (req, res) => {
  res.json({
    success: true,
    verifiers: [
      {
        walletAddress: '0xPendingVerifier123456789012345678901234567890',
        role: 'verifier',
        status: 'PENDING',
        profile: { name: 'Pending Verifier' },
        createdAt: new Date().toISOString()
      }
    ]
  });
});

router.post('/approve-verifier', checkAdminPermissions('APPROVE_VERIFIERS'), (req, res) => {
  const { wallet } = req.body;
  res.json({
    success: true,
    message: 'Verifier approved successfully',
    verifier: {
      walletAddress: wallet,
      status: 'ACTIVE'
    }
  });
});

router.post('/add-student', checkAdminPermissions('MANAGE_USERS'), (req, res) => {
  const { walletAddress, name, email } = req.body;
  
  // Mock successful addition
  res.json({
    success: true,
    message: 'Student added successfully',
    student: {
      walletAddress,
      name,
      email: email || '',
      role: 'student',
      status: 'ACTIVE'
    }
  });
});

router.post('/add-verifier', checkAdminPermissions('MANAGE_USERS'), (req, res) => {
  const { walletAddress, name, email, organization } = req.body;
  
  // Mock successful addition
  res.json({
    success: true,
    message: 'Verifier added successfully',
    verifier: {
      walletAddress,
      name,
      email: email || '',
      organization: organization || '',
      role: 'verifier',
      status: 'ACTIVE',
      isApproved: true
    }
  });
});

router.delete('/remove-student/:wallet', checkAdminPermissions('REMOVE_STUDENTS'), (req, res) => {
  const { wallet } = req.params;
  res.json({
    success: true,
    message: 'Student removed successfully'
  });
});

router.delete('/remove-verifier/:wallet', checkAdminPermissions('DISABLE_VERIFIERS'), (req, res) => {
  const { wallet } = req.params;
  res.json({
    success: true,
    message: 'Verifier disabled successfully'
  });
});

router.get('/audit-logs', checkAdminPermissions('VIEW_AUDIT_LOGS'), (req, res) => {
  res.json({
    success: true,
    logs: [
      {
        user: req.user.walletAddress,
        action: 'ADMIN_LOGIN',
        resource: '/admin/dashboard',
        timestamp: new Date().toISOString()
      },
      {
        user: req.user.walletAddress,
        action: 'VIEW_STATS',
        resource: '/admin/stats',
        timestamp: new Date().toISOString()
      }
    ]
  });
});

module.exports = router;
