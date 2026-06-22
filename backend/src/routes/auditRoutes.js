const express = require('express');

const { listAuditLogs } = require('../controllers/auditController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, requirePermission('view_audit_logs'), listAuditLogs);

module.exports = router;