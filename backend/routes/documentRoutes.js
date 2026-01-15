const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/upload', authMiddleware, roleMiddleware(['student', 'verifier', 'admin']), documentController.uploadDocument);
router.get('/my', authMiddleware, roleMiddleware(['student', 'verifier', 'admin']), documentController.getMyDocuments);
router.get('/shared', authMiddleware, roleMiddleware(['verifier', 'admin']), documentController.getSharedDocuments);
router.post('/share', authMiddleware, roleMiddleware(['student', 'verifier', 'admin']), documentController.shareDocument);
router.get('/stats', authMiddleware, roleMiddleware(['student']), documentController.getStudentStats);

module.exports = router;
