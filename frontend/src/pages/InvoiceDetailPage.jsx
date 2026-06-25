import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { hasPermission } from '../utils/permissions';
import { getSettingsRequest } from '../api/settingsApi';
import {
    applyInvoicePaymentRequest,
    getInvoicePaymentsRequest,
    getInvoiceRequest,
} from '../api/invoiceApi';

function InvoiceDetailPage() {
    const { id } = useParams();

    const [invoice, setInvoice] = useState(null);
    const [payments, setPayments] = useState([]);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [paymentNotes, setPaymentNotes] = useState('');
    const [savingPayment, setSavingPayment] = useState(false);
    const [paymentError, setPaymentError] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [settings, setSettings] = useState(null);

    const loadInvoice = async () => {
        try {
            setLoading(true);
            setError('');

            const [invoiceData, paymentsData, settingsData] = await Promise.all([
                getInvoiceRequest(id),
                getInvoicePaymentsRequest(id),
                getSettingsRequest(),
            ]);

            setInvoice(invoiceData.invoice);
            setPayments(paymentsData.payments);
            setSettings(settingsData.settings);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load invoice');
        } finally {
            setLoading(false);
        }
    };

    const handleApplyPayment = async (event) => {
        event.preventDefault();

        setPaymentError('');
        setSavingPayment(true);

        try {
            await applyInvoicePaymentRequest(id, {
                amount: paymentAmount,
                payment_method: paymentMethod,
                notes: paymentNotes,
            });

            setPaymentAmount('');
            setPaymentMethod('cash');
            setPaymentNotes('');

            await loadInvoice();
        } catch (err) {
            setPaymentError(err.response?.data?.message || 'Failed to apply payment');
        } finally {
            setSavingPayment(false);
        }
    };
    useEffect(() => {
        loadInvoice();
    }, [id]);

    if (loading) {
        return <p>Loading invoice...</p>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!invoice) {
        return <p>Invoice not found.</p>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Invoice Preview</h1>
                    <p>{invoice.invoice_number}</p>
                </div>

                <div className="header-actions">
                    <button
                        type="button"
                        className="secondary-action-button no-print"
                        onClick={() => window.print()}
                    >
                        Print
                    </button>

                    <Link className="primary-link-button" to="/invoices">
                        Back to List
                    </Link>
                </div>
            </div>

            <div className="document-preview">
                <div className="document-header">
                    <div>
                        <h2>{settings?.company_name}</h2>
                        <p>{settings?.address}</p>
                        <p>{settings?.phone}</p>
                        <p>{settings?.email}</p>
                        <p>{settings?.tax_number}</p>
                    </div>

                    <div className="document-meta">
                        <h3>Invoice</h3>
                        <p>
                            <strong>Invoice #:</strong> {invoice.invoice_number}
                        </p>
                        <p>
                            <strong>Date:</strong> {invoice.invoice_date?.slice(0, 10)}
                        </p>
                        <p>
                            <strong>Status:</strong> {invoice.payment_status}
                        </p>
                    </div>
                </div>

                <div className="document-client">
                    <h3>Bill To</h3>
                    <p>
                        <strong>{invoice.client_name}</strong>
                    </p>
                    <p>{invoice.client_email}</p>
                    <p>{invoice.client_contact_number}</p>
                    <p>{invoice.client_address}</p>
                </div>

                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Item</th>
                            <th>Description</th>
                            <th>Subscription</th>
                            <th>Qty</th>
                            <th>Unit Price</th>
                            <th>Tax %</th>
                            <th>Tax</th>
                            <th>Total</th>
                        </tr>
                        </thead>

                        <tbody>
                        {invoice.items.map((item) => (
                            <tr key={item.id}>
                                <td>{item.item_name}</td>
                                <td>{item.description}</td>
                                <td>{item.subscription_type || '-'}</td>
                                <td>{item.quantity}</td>
                                <td>{item.unit_price}</td>
                                <td>{item.tax_rate}</td>
                                <td>{item.tax_amount}</td>
                                <td>{item.line_total}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <div className="totals-box document-totals">
                    <div>
                        <span>Subtotal</span>
                        <strong>{invoice.subtotal}</strong>
                    </div>

                    <div>
                        <span>Tax</span>
                        <strong>{invoice.tax_total}</strong>
                    </div>

                    <div>
                        <span>Discount</span>
                        <strong>{invoice.discount}</strong>
                    </div>

                    <div>
                        <span>Grand Total</span>
                        <strong>{invoice.grand_total}</strong>
                    </div>
                    {invoice.payment_status !== 'paid' && hasPermission('manage_payments') && (
                        <form className="form-card payment-form" onSubmit={handleApplyPayment}>
                            <h2>Apply Payment</h2>

                            {paymentError && <div className="error-message">{paymentError}</div>}

                            <div className="form-grid">
                                <label>
                                    Amount *
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        max={invoice.balance_due}
                                        value={paymentAmount}
                                        onChange={(event) => setPaymentAmount(event.target.value)}
                                    />
                                </label>

                                <label>
                                    Payment Method
                                    <select
                                        value={paymentMethod}
                                        onChange={(event) => setPaymentMethod(event.target.value)}
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="card">Card</option>
                                        <option value="cheque">Cheque</option>
                                        <option value="other">Other</option>
                                    </select>
                                </label>

                                <label className="full-width">
                                    Notes
                                    <textarea
                                        value={paymentNotes}
                                        onChange={(event) => setPaymentNotes(event.target.value)}
                                    />
                                </label>
                            </div>

                            <div className="form-actions">
                                <button type="submit" disabled={savingPayment}>
                                    {savingPayment ? 'Applying...' : 'Apply Payment'}
                                </button>
                            </div>
                        </form>
                    )}
                    <div className="form-card">
                        <h2>Payment History</h2>

                        {payments.length === 0 ? (
                            <p>No payments recorded.</p>
                        ) : (
                            <div className="table-card">
                                <table>
                                    <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Method</th>
                                        <th>Received By</th>
                                        <th>Notes</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td>{payment.payment_date?.slice(0, 10)}</td>
                                            <td>{payment.amount}</td>
                                            <td>{payment.payment_method}</td>
                                            <td>{payment.received_by_name}</td>
                                            <td>{payment.notes}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                    <div>
                        <span>Paid</span>
                        <strong>{invoice.paid_amount}</strong>
                    </div>

                    <div>
                        <span>Balance Due</span>
                        <strong>{invoice.balance_due}</strong>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default InvoiceDetailPage;