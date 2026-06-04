const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { authenticateJWT, authorizeRoles } = require('../middleware/authMiddleware');

// Protect route with JWT
router.use(authenticateJWT);

// Only Admin can retrieve audit logs
router.get('/', authorizeRoles('Admin'), auditController.getAuditLogs);

module.exports = router;
