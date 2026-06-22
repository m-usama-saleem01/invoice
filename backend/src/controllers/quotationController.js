const {
    getQuotations,
    getQuotationById,
    createQuotation,
} = require('../services/quotationService');
const { createAuditLog } = require('../services/auditService');

const listQuotations = async (req, res) => {
    try {
        const quotations = await getQuotations();

        res.json({
            message: 'Quotations fetched successfully',
            quotations,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch quotations',
            error: error.message,
        });
    }
};

const getQuotation = async (req, res) => {
    try {
        const quotation = await getQuotationById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                message: 'Quotation not found',
            });
        }

        res.json({
            message: 'Quotation fetched successfully',
            quotation,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch quotation',
            error: error.message,
        });
    }
};

const addQuotation = async (req, res) => {
    try {
        const { client_id, items } = req.body;

        if (!client_id) {
            return res.status(400).json({
                message: 'Client is required',
            });
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'At least one quotation item is required',
            });
        }

        for (const item of items) {
            if (!item.item_name || !item.quantity || item.unit_price === undefined) {
                return res.status(400).json({
                    message: 'Each item requires item name, quantity, and unit price',
                });
            }
        }

        const quotation = await createQuotation(req.body, req.user.userId);

        res.status(201).json({
            message: 'Quotation created successfully',
            quotation,
        });
        await createAuditLog({
            userId: req.user.userId,
            action: 'create_quotation',
            entityType: 'quotation',
            entityId: quotation.id,
            details: {
                quote_number: quotation.quote_number,
                client_id: quotation.client_id,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create quotation',
            error: error.message,
        });
    }
};

module.exports = {
    listQuotations,
    getQuotation,
    addQuotation,
};