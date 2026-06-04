const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { registerRules, validate } = require('../validators/rules');

// Protect all routes with JWT middleware
router.use(authenticateJWT);

// Admin-only endpoints
router.get('/', authorizeRoles('Admin'), userController.getAllUsers);
router.post('/', authorizeRoles('Admin'), registerRules, validate, userController.createUser);
router.delete('/:id', authorizeRoles('Admin'), userController.deleteUser);

// Self-or-Admin accessible endpoints
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);

module.exports = router;
