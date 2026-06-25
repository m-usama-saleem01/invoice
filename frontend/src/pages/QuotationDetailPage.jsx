import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { hasPermission } from '../utils/permissions';
import { getSettingsRequest } from '../api/settingsApi';
import {
    convertQuotationToInvoiceRequest,
    getQuotationRequest,
} from '../api/quotationApi';

function QuotationDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [converting, setConverting] = useState(false);
    const [quotation, setQuotation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [settings, setSettings] = useState(null);

    const loadQuotation = async () => {
        try {
            setLoading(true);
            setError('');

            const [quotationData, settingsData] = await Promise.all([
                getQuotationRequest(id),
                getSettingsRequest(),
            ]);

            setQuotation(quotationData.quotation);
            setSettings(settingsData.settings);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load quotation');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQuotation();
    }, [id]);

    const handleConvertToInvoice = async () => {
        try {
            setConverting(true);
            setError('');

            const data = await convertQuotationToInvoiceRequest(id);

            navigate(`/invoices/${data.invoice.id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to convert quotation');
        } finally {
            setConverting(false);
        }
    };

    if (loading) {
        return <p>Loading quotation...</p>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!quotation) {
        return <p>Quotation not found.</p>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Quotation Preview</h1>
                    <p>{quotation.quote_number}</p>
                </div>

                <div className="header-actions">
                    <button
                        type="button"
                        className="secondary-action-button no-print"
                        onClick={() => window.print()}
                    >
                        Print
                    </button>
                    {quotation.status !== 'converted'  && hasPermission('create_invoices') && (
                        <button
                            type="button"
                            className="primary-action-button"
                            onClick={handleConvertToInvoice}
                            disabled={converting}
                        >
                            {converting ? 'Converting...' : 'Convert to Invoice'}
                        </button>
                    )}

                    <Link className="primary-link-button" to="/quotations">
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
                        <h3>Quotation</h3>
                        <p>
                            <strong>Quote #:</strong> {quotation.quote_number}
                        </p>
                        <p>
                            <strong>Date:</strong> {quotation.quotation_date?.slice(0, 10)}
                        </p>
                        <p>
                            <strong>Status:</strong> {quotation.status}
                        </p>
                    </div>
                </div>

                <div className="document-client">
                    <h3>Bill To</h3>
                    <p>
                        <strong>{quotation.client_name}</strong>
                    </p>
                    <p>{quotation.client_email}</p>
                    <p>{quotation.client_contact_number}</p>
                    <p>{quotation.client_address}</p>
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
                        {quotation.items.map((item) => (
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
                        <strong>{quotation.subtotal}</strong>
                    </div>

                    <div>
                        <span>Tax</span>
                        <strong>{quotation.tax_total}</strong>
                    </div>

                    <div>
                        <span>Discount</span>
                        <strong>{quotation.discount}</strong>
                    </div>

                    <div>
                        <span>Grand Total</span>
                        <strong>{quotation.grand_total}</strong>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default QuotationDetailPage;