import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { hasPermission } from '../utils/permissions';

import { getQuotationsRequest } from '../api/quotationApi';

function QuotationsPage() {
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadQuotations = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getQuotationsRequest();

            setQuotations(data.quotations);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load quotations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQuotations();
    }, []);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Quotations</h1>
                    <p>Create and manage customer quotations.</p>
                </div>
                {hasPermission('create_quotations') && (
                    <Link className="primary-link-button" to="/quotations/new">
                        New Quotation
                    </Link>
                )}
            </div>

            {loading && <p>Loading quotations...</p>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && (
                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Quote #</th>
                            <th>Client</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Subtotal</th>
                            <th>Tax</th>
                            <th>Discount</th>
                            <th>Total</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {quotations.map((quotation) => (
                            <tr key={quotation.id}>
                                <td>{quotation.quote_number}</td>
                                <td>{quotation.client_name}</td>
                                <td>{quotation.quotation_date?.slice(0, 10)}</td>
                                <td>{quotation.status}</td>
                                <td>{quotation.subtotal}</td>
                                <td>{quotation.tax_total}</td>
                                <td>{quotation.discount}</td>
                                <td>{quotation.grand_total}</td>
                                <td>
                                    <Link to={`/quotations/${quotation.id}`}>View</Link>
                                </td>
                            </tr>
                        ))}

                        {quotations.length === 0 && (
                            <tr>
                                <td colSpan="9">No quotations found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default QuotationsPage;