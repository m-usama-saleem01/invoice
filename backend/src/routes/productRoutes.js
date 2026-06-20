const express = require('express');

const {
    listProducts,
    getProduct,
    addProduct,
    editProduct,
    removeProduct,
    updateStock,
} = require('../controllers/productController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, requirePermission('view_products'), listProducts);
router.get('/:id', protect, requirePermission('view_products'), getProduct);
router.post('/', protect, requirePermission('create_products'), addProduct);
router.put('/:id', protect, requirePermission('edit_products'), editProduct);
router.delete('/:id', protect, requirePermission('delete_products'), removeProduct);
router.patch('/:id/stock', protect, requirePermission('manage_inventory'), updateStock);

module.exports = router;