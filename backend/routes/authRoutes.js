const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/wallet-login', authController.walletLogin);
router.post('/select-role', authController.selectRole);
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/settings', authMiddleware, authController.updateSettings);

module.exports = router;
