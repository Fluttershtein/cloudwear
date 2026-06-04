const express = require('express');
const router = express.Router();
const crmController = require('../controllers/crmController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { customerRules, validate } = require('../validators/rules');

// Protect all CRM routes with JWT
router.use(authenticateJWT);

// Role checking: Admin and Sales Manager can manage customers
router.get('/', authorizeRoles('Admin', 'Sales Manager'), crmController.getAllCustomers);
router.get('/:id', authorizeRoles('Admin', 'Sales Manager'), crmController.getCustomerById);
router.post('/', authorizeRoles('Admin', 'Sales Manager'), customerRules, validate, crmController.createCustomer);
router.put('/:id', authorizeRoles('Admin', 'Sales Manager'), customerRules, validate, crmController.updateCustomer);
router.delete('/:id', authorizeRoles('Admin', 'Sales Manager'), crmController.deleteCustomer);

module.exports = router;
