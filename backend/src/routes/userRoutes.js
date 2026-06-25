const express = require('express');

const {
    listUsers,
    addUser,
    editUser,
    changeUserStatus,
} = require('../controllers/userController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, requirePermission('manage_users'), listUsers);
router.post('/', protect, requirePermission('manage_users'), addUser);
router.put('/:id', protect, requirePermission('manage_users'), editUser);
router.patch('/:id/status', protect, requirePermission('manage_users'), changeUserStatus);

module.exports = router;