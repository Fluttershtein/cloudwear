const express = require('express');
const router = express.Router();
const migrationController = require('../controllers/migrationController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { migrationProjectRules, validate } = require('../validators/rules');

// Protect all migration routes with JWT
router.use(authenticateJWT);

// Access limited to Admin and Network Engineer
router.get('/', authorizeRoles('Admin', 'Network Engineer', 'Finance Manager', 'Sales Manager'), migrationController.getAllMigrationProjects);
router.get('/:id', authorizeRoles('Admin', 'Network Engineer'), migrationController.getMigrationProjectById);
router.post('/', authorizeRoles('Admin', 'Network Engineer'), migrationProjectRules, validate, migrationController.createMigrationProject);
router.put('/:id', authorizeRoles('Admin', 'Network Engineer'), migrationProjectRules, validate, migrationController.updateMigrationProject);
router.delete('/:id', authorizeRoles('Admin', 'Network Engineer'), migrationController.deleteMigrationProject);

module.exports = router;
