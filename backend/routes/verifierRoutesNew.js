const express = require('express');
const router = express.Router();
const verifierController = require('../controllers/verifierController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Apply authentication and role middleware to all verifier routes
router.use(authMiddleware);
router.use(roleMiddleware(['verifier']));

// Verifier dashboard
router.get('/stats', verifierController.getVerifierStats);

// Document verification
router.post('/verify', verifierController.verifyDocument);
router.get('/history', verifierController.getVerificationHistory);
router.get('/verified', verifierController.getVerifiedDocuments);
router.get('/pending', verifierController.getPendingVerifications);

module.exports = router;
