const express = require('express');

const {
    customerSalesReport,
    customerStatement,
    unpaidInvoicesReport,
    dashboardSummary,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');

const router = express.Router();

router.get(
    '/dashboard-summary',
    protect,
    requirePermission('view_reports'),
    dashboardSummary
);

router.get(
    '/customer-sales',
    protect,
    requirePermission('view_reports'),
    customerSalesReport
);

router.get(
    '/customer-statement/:clientId',
    protect,
    requirePermission('view_reports'),
    customerStatement
);

router.get(
    '/unpaid-invoices',
    protect,
    requirePermission('view_reports'),
    unpaidInvoicesReport
);

module.exports = router;