const express = require('express');

const {
    listInvoicePayments,
    addInvoicePayment,
} = require('../controllers/paymentController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router({ mergeParams: true });

router.get('/', protect, requirePermission('view_invoices'), listInvoicePayments);
router.post('/', protect, requirePermission('manage_payments'), addInvoicePayment);

module.exports = router;