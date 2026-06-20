const express = require('express');

const {
    listInvoices,
    getInvoice,
    addInvoice,
} = require('../controllers/invoiceController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get('/', protect, requirePermission('view_invoices'), listInvoices);
router.get('/:id', protect, requirePermission('view_invoices'), getInvoice);
router.post('/', protect, requirePermission('create_invoices'), addInvoice);

module.exports = router;