import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getInvoiceRequest } from '../api/invoiceApi';

function InvoiceDetailPage() {
    const { id } = useParams();

    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadInvoice = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getInvoiceRequest(id);

            setInvoice(data.invoice);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load invoice');
        } finally {
            setLoading(false);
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

                <Link className="primary-link-button" to="/invoices">
                    Back to List
                </Link>
            </div>

            <div className="document-preview">
                <div className="document-header">
                    <div>
                        <h2>Your Company Name</h2>
                        <p>Company address and contact will go here.</p>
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