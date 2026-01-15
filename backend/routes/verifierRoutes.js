const express = require('express');
const router = express.Router();
const verifierController = require('../controllers/verifierController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const verifierMiddleware = require('../middleware/verifierMiddleware');

// Apply authentication to all verifier routes
router.use(authMiddleware);

// Dashboard and stats
router.get('/dashboard-stats', verifierMiddleware, verifierController.getDashboardStats);
router.get('/queue-stats', verifierMiddleware, verifierController.getQueueStats);

// Profile management
router.get('/profile', verifierMiddleware, verifierController.getProfile);
router.put('/profile', verifierMiddleware, verifierController.updateProfile);
router.put('/settings', verifierMiddleware, verifierController.updateSettings);

// Document management
router.get('/documents', verifierController.getPendingDocuments);
router.get('/documents/search', verifierController.searchDocuments);
router.get('/documents/:documentId', verifierController.getDocumentDetails);
router.post('/assign', verifierMiddleware, verifierController.assignDocument);

// Verification operations
router.post('/verify', verifierController.verifyDocument);
router.post('/bulk-verify', verifierController.bulkVerifyDocuments);

// History and analytics
router.get('/history', verifierMiddleware, verifierController.getVerificationHistory);
router.get('/verified-documents', verifierMiddleware, verifierController.getVerifiedDocuments);
router.get('/analytics', verifierMiddleware, verifierController.getAnalytics);

// Legacy routes (for backward compatibility)
router.post('/verify', roleMiddleware(['verifier', 'admin']), verifierController.verifyDocument);
router.get('/history', roleMiddleware(['verifier', 'admin']), verifierController.getVerificationHistory);
router.get('/verified-documents', roleMiddleware(['verifier', 'admin']), verifierController.getVerifiedDocuments);

module.exports = router;
