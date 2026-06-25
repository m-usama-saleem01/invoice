const express = require('express');

const {
    getSettings,
    updateSettings,
} = require('../controllers/settingsController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, getSettings);
router.put('/', protect, requirePermission('manage_settings'), updateSettings);

module.exports = router;