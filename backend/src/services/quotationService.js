const db = require('../config/db');
const { calculateDocumentTotals } = require('../utils/calculateTotals');
const { generateQuoteNumber } = require('../utils/generateNumbers');

const getQuotations = async () => {
    const [rows] = await db.query(
        `
    SELECT
      quotations.*,
      clients.name AS client_name,
      users.name AS created_by_name
    FROM quotations
    JOIN clients ON quotations.client_id = clients.id
    JOIN users ON quotations.created_by = users.id
    ORDER BY quotations.created_at DESC
    `
    );

    return rows;
};

const getQuotationById = async (id) => {
    const [quotationRows] = await db.query(
        `
    SELECT
      quotations.*,
      clients.name AS client_name,
      clients.email AS client_email,
      clients.contact_number AS client_contact_number,
      clients.address AS client_address,
      users.name AS created_by_name
    FROM quotations
    JOIN clients ON quotations.client_id = clients.id
    JOIN users ON quotations.created_by = users.id
    WHERE quotations.id = ?
    `,
        [id]
    );

    if (quotationRows.length === 0) {
        return null;
    }

    const [items] = await db.query(
        `
    SELECT *
    FROM quotation_items
    WHERE quotation_id = ?
    ORDER BY id ASC
    `,
        [id]
    );

    return {
        ...quotationRows[0],
        items,
    };
};

const createQuotation = async (quotationData, userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const {
            client_id,
            quotation_date,
            discount,
            items,
        } = quotationData;

        const totals = calculateDocumentTotals(items, discount);
        const quoteNumber = generateQuoteNumber();

        const [quotationResult] = await connection.query(
            `
      INSERT INTO quotations (
        quote_number,
        client_id,
        quotation_date,
        subtotal,
        discount,
        tax_total,
        grand_total,
        status,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
            [
                quoteNumber,
                client_id,
                quotation_date || new Date(),
                totals.subtotal,
                totals.discount,
                totals.tax_total,
                totals.grand_total,
                'recorded',
                userId,
            ]
        );

        const quotationId = quotationResult.insertId;

        for (const item of totals.calculatedItems) {
            await connection.query(
                `
        INSERT INTO quotation_items (
          quotation_id,
          product_id,
          item_name,
          description,
          quantity,
          unit_price,
          tax_rate,
          tax_amount,
          line_total,
          subscription_type
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
                [
                    quotationId,
                    item.product_id || null,
                    item.item_name,
                    item.description || null,
                    item.quantity,
                    item.unit_price,
                    item.tax_rate || 0,
                    item.tax_amount,
                    item.line_total,
                    item.subscription_type || null,
                ]
            );
        }

        await connection.commit();

        return getQuotationById(quotationId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = {
    getQuotations,
    getQuotationById,
    createQuotation,
};