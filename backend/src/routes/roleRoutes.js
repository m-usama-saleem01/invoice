const express = require('express');

const { listRoles } = require('../controllers/userController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, requirePermission('manage_users'), listRoles);

module.exports = router;