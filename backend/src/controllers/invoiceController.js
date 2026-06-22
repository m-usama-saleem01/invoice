const {
    getInvoices,
    getInvoiceById,
    createInvoice,
    createInvoiceFromQuotation,
} = require('../services/invoiceService');
const { createAuditLog } = require('../services/auditService');

const listInvoices = async (req, res) => {
    try {
        const invoices = await getInvoices();

        res.json({
            message: 'Invoices fetched successfully',
            invoices,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch invoices',
            error: error.message,
        });
    }
};

const getInvoice = async (req, res) => {
    try {
        const invoice = await getInvoiceById(req.params.id);

        if (!invoice) {
            return res.status(404).json({
                message: 'Invoice not found',
            });
        }

        res.json({
            message: 'Invoice fetched successfully',
            invoice,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch invoice',
            error: error.message,
        });
    }
};

const addInvoice = async (req, res) => {
    try {
        const { client_id, items } = req.body;

        if (!client_id) {
            return res.status(400).json({
                message: 'Client is required',
            });
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'At least one invoice item is required',
            });
        }

        for (const item of items) {
            if (!item.item_name || !item.quantity || item.unit_price === undefined) {
                return res.status(400).json({
                    message: 'Each item requires item name, quantity, and unit price',
                });
            }
        }

        const invoice = await createInvoice(req.body, req.user.userId);

        res.status(201).json({
            message: 'Invoice created successfully',
            invoice,
        });
        await createAuditLog({
            userId: req.user.userId,
            action: 'create_invoice',
            entityType: 'invoice',
            entityId: invoice.id,
            details: {
                invoice_number: invoice.invoice_number,
                client_id: invoice.client_id,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create invoice',
            error: error.message,
        });
    }
};

const convertQuotationToInvoice = async (req, res) => {
    try {
        const invoice = await createInvoiceFromQuotation(
            req.params.id,
            req.user.userId
        );

        res.status(201).json({
            message: 'Invoice created from quotation successfully',
            invoice,
        });
        await createAuditLog({
            userId: req.user.userId,
            action: 'convert_quotation_to_invoice',
            entityType: 'invoice',
            entityId: invoice.id,
            details: {
                invoice_number: invoice.invoice_number,
                quotation_id: req.params.id,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to convert quotation to invoice',
            error: error.message,
        });
    }
};

module.exports = {
    listInvoices,
    getInvoice,
    addInvoice,
    convertQuotationToInvoice,
};