const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Apply authentication and role middleware to all admin routes
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// Admin dashboard
router.get('/stats', adminController.getSystemStats);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/user-role', adminController.updateUserRole);
router.get('/users/:id', adminController.getUserDetails);

// Verifier management
router.get('/verifier-requests', adminController.getVerifierRequests);
router.post('/approve-verifier', adminController.approveVerifier);
router.post('/reject-verifier', adminController.rejectVerifier);

// Document management
router.get('/documents', adminController.getAllDocuments);
router.delete('/documents/:id', adminController.deleteDocument);
router.put('/documents/:id', adminController.updateDocumentStatus);

// Audit logs
router.get('/audit-logs', adminController.getAuditLogs);
router.get('/audit-logs/:id', adminController.getAuditLogDetails);

// System settings
router.get('/settings', adminController.getSystemSettings);
router.put('/settings', adminController.updateSystemSettings);

// Export functionality
router.get('/export/users', adminController.exportUsers);
router.get('/export/documents', adminController.exportDocuments);
router.get('/export/audit-logs', adminController.exportAuditLogs);

module.exports = router;
