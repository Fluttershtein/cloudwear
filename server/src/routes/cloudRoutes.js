const express = require('express');
const router = express.Router();
const cloudController = require('../controllers/cloudController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { cloudResourceRules, validate } = require('../validators/rules');

// Protect all cloud routes with JWT
router.use(authenticateJWT);

// Access limited to Admin and Network Engineer
router.get('/', authorizeRoles('Admin', 'Network Engineer'), cloudController.getAllCloudResources);
router.get('/:id', authorizeRoles('Admin', 'Network Engineer'), cloudController.getCloudResourceById);
router.post('/', authorizeRoles('Admin', 'Network Engineer'), cloudResourceRules, validate, cloudController.createCloudResource);
router.put('/:id', authorizeRoles('Admin', 'Network Engineer'), cloudResourceRules, validate, cloudController.updateCloudResource);
router.delete('/:id', authorizeRoles('Admin', 'Network Engineer'), cloudController.deleteCloudResource);

module.exports = router;
