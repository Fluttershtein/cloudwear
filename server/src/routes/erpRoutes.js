const express = require('express');
const router = express.Router();
const erpController = require('../controllers/erpController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { erpRecordRules, validate } = require('../validators/rules');

// Protect all ERP routes with JWT
router.use(authenticateJWT);

// Sub-resource endpoints
router.get('/departments', authorizeRoles('Admin', 'Finance Manager', 'Sales Manager'), erpController.getDepartments);

// ERP CRUD endpoints
router.get('/', authorizeRoles('Admin', 'Finance Manager', 'Sales Manager'), erpController.getAllErpRecords);
router.get('/:id', authorizeRoles('Admin', 'Finance Manager'), erpController.getErpRecordById);
router.post('/', authorizeRoles('Admin', 'Finance Manager'), erpRecordRules, validate, erpController.createErpRecord);
router.put('/:id', authorizeRoles('Admin', 'Finance Manager'), erpRecordRules, validate, erpController.updateErpRecord);
router.delete('/:id', authorizeRoles('Admin', 'Finance Manager'), erpController.deleteErpRecord);

module.exports = router;
