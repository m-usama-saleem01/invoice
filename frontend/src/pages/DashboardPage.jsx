import { useEffect, useState } from 'react';

import { getDashboardSummaryRequest } from '../api/reportApi';

function DashboardPage() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadSummary = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getDashboardSummaryRequest();

            setSummary(data.summary);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSummary();
    }, []);

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of clients, products, quotations, invoices, and payments.</p>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            {summary && (
                <div className="summary-grid">
                    <div className="summary-card">
                        <span>Total Clients</span>
                        <strong>{summary.total_clients}</strong>
                    </div>

                    <div className="summary-card">
                        <span>Total Products</span>
                        <strong>{summary.total_products}</strong>
                    </div>

                    <div className="summary-card">
                        <span>Total Quotations</span>
                        <strong>{summary.total_quotations}</strong>
                    </div>

                    <div className="summary-card">
                        <span>Total Invoices</span>
                        <strong>{summary.total_invoices}</strong>
                    </div>

                    <div className="summary-card">
                        <span>Invoice Amount</span>
                        <strong>{summary.total_invoice_amount}</strong>
                    </div>

                    <div className="summary-card">
                        <span>Total Paid</span>
                        <strong>{summary.total_paid}</strong>
                    </div>

                    <div className="summary-card">
                        <span>Unpaid Balance</span>
                        <strong>{summary.total_balance}</strong>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DashboardPage;