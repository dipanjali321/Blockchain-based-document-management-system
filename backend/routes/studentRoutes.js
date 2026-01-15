const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Apply authentication and role middleware to all student routes
router.use(authMiddleware);
router.use(roleMiddleware(['student']));

// Student dashboard
router.get('/stats', studentController.getStudentStats);

// Profile management
router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);
router.put('/settings', studentController.updateSettings);

// Document management
router.get('/documents', studentController.getStudentDocuments);
router.post('/upload', studentController.uploadDocument);
router.post('/share', studentController.shareDocument);
router.get('/shared', studentController.getSharedDocuments);
router.delete('/documents/:documentId', studentController.deleteDocument);
router.get('/documents/:documentId/status', studentController.getDocumentStatus);

// Verification history
router.get('/verification-history', studentController.getVerificationHistory);

// Verifiers
router.get('/verifiers', studentController.getAvailableVerifiers);

module.exports = router;
