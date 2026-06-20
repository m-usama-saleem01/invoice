const {
    getPaymentsByInvoiceId,
    applyPaymentToInvoice,
} = require('../services/paymentService');

const listInvoicePayments = async (req, res) => {
    try {
        const payments = await getPaymentsByInvoiceId(req.params.id);

        res.json({
            message: 'Payments fetched successfully',
            payments,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch payments',
            error: error.message,
        });
    }
};

const addInvoicePayment = async (req, res) => {
    try {
        const { amount } = req.body;

        if (amount === undefined || amount === '') {
            return res.status(400).json({
                message: 'Payment amount is required',
            });
        }

        const result = await applyPaymentToInvoice(
            req.params.id,
            req.body,
            req.user.userId
        );

        res.status(201).json({
            message: 'Payment applied successfully',
            result,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to apply payment',
            error: error.message,
        });
    }
};

module.exports = {
    listInvoicePayments,
    addInvoicePayment,
};