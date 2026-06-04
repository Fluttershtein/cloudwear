const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { registerRules, loginRules, validate } = require('../validators/rules');
const { authenticateJWT } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', registerRules, validate, authController.register);
router.post('/login', loginRules, validate, authController.login);

// Private routes
router.post('/logout', authenticateJWT, authController.logout);

module.exports = router;
