const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// 🔐 ADMIN ROUTE PROTECTION - CRITICAL
router.use(authMiddleware);
router.use(adminMiddleware);

// 1️⃣ ADMIN DASHBOARD STATS
router.get('/stats', adminController.getSystemStats);
router.get('/system-stats', adminController.getSystemStats);
router.get('/analytics', adminController.getSystemAnalytics);

// 2️⃣ VERIFIER MANAGEMENT
router.get('/verifier-requests', adminController.getVerifierRequests);
router.post('/approve-verifier', adminController.approveVerifier);
router.post('/add-verifier', adminController.addVerifier);
router.get('/verifiers', adminController.getVerifiers);
router.delete('/remove-verifier/:wallet', adminController.removeVerifier);
router.get('/verifiers/:wallet', adminController.getVerifierDetails);
router.put('/verifiers/:wallet/status', adminController.updateVerifierStatus);
router.get('/verifiers/:wallet/performance', adminController.getVerifierPerformance);

// 3️⃣ STUDENT MANAGEMENT
router.get('/students', adminController.getStudents);
router.post('/add-student', adminController.addStudent);
router.delete('/remove-student/:wallet', adminController.removeStudent);
router.get('/students/:wallet', adminController.getStudentDetails);
router.put('/students/:wallet/status', adminController.updateStudentStatus);
router.get('/students/:wallet/documents', adminController.getStudentDocuments);

// 4️⃣ SYSTEM MONITORING
router.get('/audit-logs', adminController.getAuditLogs);

// 5️⃣ SEARCH AND FILTERING
router.get('/search/users', adminController.searchUsers);

// Legacy routes for backward compatibility
router.get('/users', adminController.getAllUsers);
router.put('/user-role', adminController.updateUserRole);
router.get('/all-documents', adminController.getAllDocuments);

// 10️⃣ CREATE ADMIN (for initial setup)
router.post('/create-admin', adminController.createAdmin);

module.exports = router;
