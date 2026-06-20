import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getInvoicesRequest } from '../api/invoiceApi';

function InvoicesPage() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadInvoices = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getInvoicesRequest();

            setInvoices(data.invoices);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInvoices();
    }, []);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Invoices</h1>
                    <p>View customer invoices and payment status.</p>
                </div>
            </div>

            {loading && <p>Loading invoices...</p>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && (
                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Invoice #</th>
                            <th>Client</th>
                            <th>Date</th>
                            <th>Payment Status</th>
                            <th>Total</th>
                            <th>Paid</th>
                            <th>Balance</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {invoices.map((invoice) => (
                            <tr key={invoice.id}>
                                <td>{invoice.invoice_number}</td>
                                <td>{invoice.client_name}</td>
                                <td>{invoice.invoice_date?.slice(0, 10)}</td>
                                <td>{invoice.payment_status}</td>
                                <td>{invoice.grand_total}</td>
                                <td>{invoice.paid_amount}</td>
                                <td>{invoice.balance_due}</td>
                                <td>
                                    <Link to={`/invoices/${invoice.id}`}>View</Link>
                                </td>
                            </tr>
                        ))}

                        {invoices.length === 0 && (
                            <tr>
                                <td colSpan="8">No invoices found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default InvoicesPage;