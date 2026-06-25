const {
    getCustomerSalesReport,
    getCustomerStatement,
    getUnpaidInvoicesReport,
    getDashboardSummary,
} = require('../services/reportService');

const customerSalesReport = async (req, res) => {
    try {
        const report = await getCustomerSalesReport();

        res.json({
            message: 'Customer sales report fetched successfully',
            report,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch customer sales report',
            error: error.message,
        });
    }
};

const customerStatement = async (req, res) => {
    try {
        const statement = await getCustomerStatement(req.params.clientId);

        if (!statement) {
            return res.status(404).json({
                message: 'Client not found',
            });
        }

        res.json({
            message: 'Customer statement fetched successfully',
            statement,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch customer statement',
            error: error.message,
        });
    }
};

const unpaidInvoicesReport = async (req, res) => {
    try {
        const report = await getUnpaidInvoicesReport();

        res.json({
            message: 'Unpaid invoices report fetched successfully',
            report,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch unpaid invoices report',
            error: error.message,
        });
    }
};

const dashboardSummary = async (req, res) => {
    try {
        const summary = await getDashboardSummary();

        res.json({
            message: 'Dashboard summary fetched successfully',
            summary,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch dashboard summary',
            error: error.message,
        });
    }
};

module.exports = {
    customerSalesReport,
    customerStatement,
    unpaidInvoicesReport,
    dashboardSummary,
};