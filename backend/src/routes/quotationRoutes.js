const express = require('express');

const {
    listQuotations,
    getQuotation,
    addQuotation,
} = require('../controllers/quotationController');
const { convertQuotationToInvoice } = require('../controllers/invoiceController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');


const router = express.Router();

router.get('/', protect, requirePermission('view_quotations'), listQuotations);
router.post(
    '/:id/convert-to-invoice',
    protect,
    requirePermission('create_invoices'),
    convertQuotationToInvoice
);
router.get('/:id', protect, requirePermission('view_quotations'), getQuotation);
router.post('/', protect, requirePermission('create_quotations'), addQuotation);

module.exports = router;