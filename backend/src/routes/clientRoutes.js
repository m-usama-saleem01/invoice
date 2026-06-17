const express = require('express');

const {
    listClients,
    getClient,
    addClient,
    editClient,
    removeClient,
} = require('../controllers/clientController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, requirePermission('view_clients'), listClients);
router.get('/:id', protect, requirePermission('view_clients'), getClient);
router.post('/', protect, requirePermission('create_clients'), addClient);
router.put('/:id', protect, requirePermission('edit_clients'), editClient);
router.delete('/:id', protect, requirePermission('delete_clients'), removeClient);

module.exports = router;