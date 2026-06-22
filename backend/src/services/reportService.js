const db = require('../config/db');

const getCustomerSalesReport = async () => {
    const [rows] = await db.query(
        `
    SELECT
      clients.id AS client_id,
      clients.name AS client_name,
      clients.contact_number,
      clients.email,
      COUNT(invoices.id) AS invoice_count,
      COALESCE(SUM(invoices.grand_total), 0) AS total_sales,
      COALESCE(SUM(invoices.paid_amount), 0) AS total_paid,
      COALESCE(SUM(invoices.balance_due), 0) AS total_balance
    FROM clients
    LEFT JOIN invoices ON clients.id = invoices.client_id
    GROUP BY clients.id
    ORDER BY total_sales DESC
    `
    );

    return rows;
};

const getCustomerStatement = async (clientId) => {
    const [clientRows] = await db.query(
        `
    SELECT *
    FROM clients
    WHERE id = ?
    `,
        [clientId]
    );

    if (clientRows.length === 0) {
        return null;
    }

    const [invoices] = await db.query(
        `
    SELECT
      id,
      invoice_number,
      invoice_date,
      grand_total,
      paid_amount,
      balance_due,
      payment_status
    FROM invoices
    WHERE client_id = ?
    ORDER BY invoice_date ASC, id ASC
    `,
        [clientId]
    );

    const [payments] = await db.query(
        `
    SELECT
      payments.id,
      payments.invoice_id,
      invoices.invoice_number,
      payments.payment_date,
      payments.amount,
      payments.payment_method,
      payments.notes
    FROM payments
    JOIN invoices ON payments.invoice_id = invoices.id
    WHERE invoices.client_id = ?
    ORDER BY payments.payment_date ASC, payments.id ASC
    `,
        [clientId]
    );

    const summary = invoices.reduce(
        (totals, invoice) => {
            totals.total_sales += Number(invoice.grand_total);
            totals.total_paid += Number(invoice.paid_amount);
            totals.total_balance += Number(invoice.balance_due);

            return totals;
        },
        {
            total_sales: 0,
            total_paid: 0,
            total_balance: 0,
        }
    );

    return {
        client: clientRows[0],
        invoices,
        payments,
        summary,
    };
};

const getUnpaidInvoicesReport = async () => {
    const [rows] = await db.query(
        `
    SELECT
      invoices.id,
      invoices.invoice_number,
      invoices.invoice_date,
      invoices.grand_total,
      invoices.paid_amount,
      invoices.balance_due,
      invoices.payment_status,
      clients.name AS client_name,
      clients.contact_number,
      clients.email
    FROM invoices
    JOIN clients ON invoices.client_id = clients.id
    WHERE invoices.balance_due > 0
    ORDER BY invoices.invoice_date ASC
    `
    );

    return rows;
};

module.exports = {
    getCustomerSalesReport,
    getCustomerStatement,
    getUnpaidInvoicesReport,
};