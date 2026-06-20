const db = require('../config/db');
const { calculateDocumentTotals } = require('../utils/calculateTotals');
const { generateInvoiceNumber } = require('../utils/generateNumbers');
const { getQuotationById } = require('./quotationService');

const getInvoices = async () => {
    const [rows] = await db.query(
        `
    SELECT
      invoices.*,
      clients.name AS client_name,
      users.name AS created_by_name
    FROM invoices
    JOIN clients ON invoices.client_id = clients.id
    JOIN users ON invoices.created_by = users.id
    ORDER BY invoices.created_at DESC
    `
    );

    return rows;
};

const getInvoiceById = async (id) => {
    const [invoiceRows] = await db.query(
        `
    SELECT
      invoices.*,
      clients.name AS client_name,
      clients.email AS client_email,
      clients.contact_number AS client_contact_number,
      clients.address AS client_address,
      users.name AS created_by_name
    FROM invoices
    JOIN clients ON invoices.client_id = clients.id
    JOIN users ON invoices.created_by = users.id
    WHERE invoices.id = ?
    `,
        [id]
    );

    if (invoiceRows.length === 0) {
        return null;
    }

    const [items] = await db.query(
        `
    SELECT *
    FROM invoice_items
    WHERE invoice_id = ?
    ORDER BY id ASC
    `,
        [id]
    );

    return {
        ...invoiceRows[0],
        items,
    };
};

const reduceStockForInvoiceItems = async (connection, items) => {
    for (const item of items) {
        if (!item.product_id) {
            continue;
        }

        const [productRows] = await connection.query(
            `
      SELECT id, product_type, stock_quantity
      FROM products
      WHERE id = ?
      `,
            [item.product_id]
        );

        if (productRows.length === 0) {
            continue;
        }

        const product = productRows[0];

        if (product.product_type !== 'physical') {
            continue;
        }

        const newStock = Number(product.stock_quantity) - Number(item.quantity);

        if (newStock < 0) {
            throw new Error(`Not enough stock for product ID ${product.id}`);
        }

        await connection.query(
            `
      UPDATE products
      SET stock_quantity = ?
      WHERE id = ?
      `,
            [newStock, product.id]
        );
    }
};

const createInvoice = async (invoiceData, userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const {
            client_id,
            invoice_date,
            discount,
            items,
            quotation_id,
        } = invoiceData;

        const totals = calculateDocumentTotals(items, discount);
        const invoiceNumber = generateInvoiceNumber();

        await reduceStockForInvoiceItems(connection, totals.calculatedItems);

        const [invoiceResult] = await connection.query(
            `
      INSERT INTO invoices (
        invoice_number,
        quotation_id,
        client_id,
        invoice_date,
        subtotal,
        discount,
        tax_total,
        grand_total,
        paid_amount,
        balance_due,
        payment_status,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
            [
                invoiceNumber,
                quotation_id || null,
                client_id,
                invoice_date || new Date(),
                totals.subtotal,
                totals.discount,
                totals.tax_total,
                totals.grand_total,
                0,
                totals.grand_total,
                'unpaid',
                userId,
            ]
        );

        const invoiceId = invoiceResult.insertId;

        for (const item of totals.calculatedItems) {
            await connection.query(
                `
        INSERT INTO invoice_items (
          invoice_id,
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
                    invoiceId,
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

        if (quotation_id) {
            await connection.query(
                `
        UPDATE quotations
        SET status = 'converted'
        WHERE id = ?
        `,
                [quotation_id]
            );
        }

        await connection.commit();

        return getInvoiceById(invoiceId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const createInvoiceFromQuotation = async (quotationId, userId) => {
    const quotation = await getQuotationById(quotationId);

    if (!quotation) {
        throw new Error('Quotation not found');
    }

    if (quotation.status === 'converted') {
        throw new Error('Quotation is already converted');
    }

    const invoiceData = {
        quotation_id: quotation.id,
        client_id: quotation.client_id,
        invoice_date: new Date(),
        discount: quotation.discount,
        items: quotation.items.map((item) => ({
            product_id: item.product_id,
            item_name: item.item_name,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            tax_rate: item.tax_rate,
            subscription_type: item.subscription_type,
        })),
    };

    return createInvoice(invoiceData, userId);
};

module.exports = {
    getInvoices,
    getInvoiceById,
    createInvoice,
    createInvoiceFromQuotation,
};