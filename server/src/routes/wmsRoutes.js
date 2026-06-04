const express = require('express');
const router = express.Router();
const wmsController = require('../controllers/wmsController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');
const { warehouseRules, inventoryRules, validate } = require('../validators/rules');

// Protect all WMS endpoints with JWT authentication
router.use(authenticateJWT);

// Warehouse CRUD routes
router.get('/warehouses', authorizeRoles('Admin', 'Warehouse Manager', 'Finance Manager', 'Sales Manager'), wmsController.getAllWarehouses);
router.get('/warehouses/:id', authorizeRoles('Admin', 'Warehouse Manager'), wmsController.getWarehouseById);
router.post('/warehouses', authorizeRoles('Admin', 'Warehouse Manager'), warehouseRules, validate, wmsController.createWarehouse);
router.put('/warehouses/:id', authorizeRoles('Admin', 'Warehouse Manager'), warehouseRules, validate, wmsController.updateWarehouse);
router.delete('/warehouses/:id', authorizeRoles('Admin', 'Warehouse Manager'), wmsController.deleteWarehouse);

// Inventory CRUD routes
router.get('/inventory', authorizeRoles('Admin', 'Warehouse Manager', 'Finance Manager', 'Sales Manager'), wmsController.getAllInventory);
router.get('/inventory/:id', authorizeRoles('Admin', 'Warehouse Manager'), wmsController.getInventoryById);
router.post('/inventory', authorizeRoles('Admin', 'Warehouse Manager'), inventoryRules, validate, wmsController.createInventory);
router.put('/inventory/:id', authorizeRoles('Admin', 'Warehouse Manager'), inventoryRules, validate, wmsController.updateInventory);
router.delete('/inventory/:id', authorizeRoles('Admin', 'Warehouse Manager'), wmsController.deleteInventory);

module.exports = router;
