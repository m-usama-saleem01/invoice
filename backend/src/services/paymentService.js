const db = require('../config/db');

const getPaymentsByInvoiceId = async (invoiceId) => {
    const [rows] = await db.query(
        `
    SELECT
      payments.*,
      users.name AS received_by_name
    FROM payments
    JOIN users ON payments.received_by = users.id
    WHERE payments.invoice_id = ?
    ORDER BY payments.payment_date DESC, payments.created_at DESC
    `,
        [invoiceId]
    );

    return rows;
};

const calculatePaymentStatus = (grandTotal, paidAmount) => {
    const total = Number(grandTotal);
    const paid = Number(paidAmount);

    if (paid <= 0) {
        return 'unpaid';
    }

    if (paid >= total) {
        return 'paid';
    }

    return 'partial';
};

const applyPaymentToInvoice = async (invoiceId, paymentData, userId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [invoiceRows] = await connection.query(
            `
      SELECT id, grand_total, paid_amount, balance_due
      FROM invoices
      WHERE id = ?
      `,
            [invoiceId]
        );

        if (invoiceRows.length === 0) {
            throw new Error('Invoice not found');
        }

        const invoice = invoiceRows[0];
        const amount = Number(paymentData.amount);

        if (!amount || amount <= 0) {
            throw new Error('Payment amount must be greater than zero');
        }

        if (amount > Number(invoice.balance_due)) {
            throw new Error('Payment amount cannot be greater than balance due');
        }

        await connection.query(
            `
      INSERT INTO payments (
        invoice_id,
        payment_date,
        amount,
        payment_method,
        notes,
        received_by
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
            [
                invoiceId,
                paymentData.payment_date || new Date(),
                amount,
                paymentData.payment_method || 'cash',
                paymentData.notes || null,
                userId,
            ]
        );

        const newPaidAmount = Number(invoice.paid_amount) + amount;
        const newBalanceDue = Number(invoice.grand_total) - newPaidAmount;
        const newPaymentStatus = calculatePaymentStatus(
            invoice.grand_total,
            newPaidAmount
        );

        await connection.query(
            `
      UPDATE invoices
      SET
        paid_amount = ?,
        balance_due = ?,
        payment_status = ?
      WHERE id = ?
      `,
            [newPaidAmount, newBalanceDue, newPaymentStatus, invoiceId]
        );

        await connection.commit();

        return {
            paid_amount: newPaidAmount,
            balance_due: newBalanceDue,
            payment_status: newPaymentStatus,
            payments: await getPaymentsByInvoiceId(invoiceId),
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = {
    getPaymentsByInvoiceId,
    applyPaymentToInvoice,
};