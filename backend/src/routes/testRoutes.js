const express = require('express');

const { testDatabaseConnection } = require('../controllers/testController');
const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get(
    '/db-test',
    protect,
    requirePermission('view_reports'),
    testDatabaseConnection
);

module.exports = router;