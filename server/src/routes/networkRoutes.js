const express = require('express');
const router = express.Router();
const networkController = require('../controllers/networkController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { networkDeviceRules, validate } = require('../validators/rules');

// Protect all network routes with JWT
router.use(authenticateJWT);

// Access limited to Admin and Network Engineer
router.get('/', authorizeRoles('Admin', 'Network Engineer'), networkController.getAllNetworkDevices);
router.get('/:id', authorizeRoles('Admin', 'Network Engineer'), networkController.getNetworkDeviceById);
router.post('/', authorizeRoles('Admin', 'Network Engineer'), networkDeviceRules, validate, networkController.createNetworkDevice);
router.put('/:id', authorizeRoles('Admin', 'Network Engineer'), networkDeviceRules, validate, networkController.updateNetworkDevice);
router.delete('/:id', authorizeRoles('Admin', 'Network Engineer'), networkController.deleteNetworkDevice);

module.exports = router;
