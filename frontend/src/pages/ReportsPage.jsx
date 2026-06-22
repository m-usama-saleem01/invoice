import { useEffect, useState } from 'react';

import { getClientsRequest } from '../api/clientApi';
import {
    getCustomerSalesReportRequest,
    getCustomerStatementRequest,
    getUnpaidInvoicesReportRequest,
} from '../api/reportApi';

function ReportsPage() {
    const [salesReport, setSalesReport] = useState([]);
    const [unpaidInvoices, setUnpaidInvoices] = useState([]);
    const [clients, setClients] = useState([]);
    const [selectedClientId, setSelectedClientId] = useState('');
    const [statement, setStatement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statementLoading, setStatementLoading] = useState(false);
    const [error, setError] = useState('');
    const [statementError, setStatementError] = useState('');

    const loadReports = async () => {
        try {
            setLoading(true);
            setError('');

            const [salesData, unpaidData, clientsData] = await Promise.all([
                getCustomerSalesReportRequest(),
                getUnpaidInvoicesReportRequest(),
                getClientsRequest(),
            ]);

            setSalesReport(salesData.report);
            setUnpaidInvoices(unpaidData.report);
            setClients(clientsData.clients);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    const loadStatement = async () => {
        if (!selectedClientId) {
            setStatementError('Please select a client');
            return;
        }

        try {
            setStatementLoading(true);
            setStatementError('');

            const data = await getCustomerStatementRequest(selectedClientId);

            setStatement(data.statement);
        } catch (err) {
            setStatementError(err.response?.data?.message || 'Failed to load statement');
        } finally {
            setStatementLoading(false);
        }
    };

    if (loading) {
        return <p>Loading reports...</p>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Reports</h1>
                    <p>View customer sales, statements, and unpaid invoices.</p>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="form-card">
                <h2>Customer Sales Report</h2>

                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Client</th>
                            <th>Contact</th>
                            <th>Email</th>
                            <th>Invoices</th>
                            <th>Total Sales</th>
                            <th>Total Paid</th>
                            <th>Total Balance</th>
                        </tr>
                        </thead>

                        <tbody>
                        {salesReport.map((row) => (
                            <tr key={row.client_id}>
                                <td>{row.client_name}</td>
                                <td>{row.contact_number}</td>
                                <td>{row.email}</td>
                                <td>{row.invoice_count}</td>
                                <td>{row.total_sales}</td>
                                <td>{row.total_paid}</td>
                                <td>{row.total_balance}</td>
                            </tr>
                        ))}

                        {salesReport.length === 0 && (
                            <tr>
                                <td colSpan="7">No sales report data found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="form-card">
                <h2>Unpaid Invoices</h2>

                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Invoice #</th>
                            <th>Client</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Paid</th>
                            <th>Balance</th>
                            <th>Status</th>
                        </tr>
                        </thead>

                        <tbody>
                        {unpaidInvoices.map((invoice) => (
                            <tr key={invoice.id}>
                                <td>{invoice.invoice_number}</td>
                                <td>{invoice.client_name}</td>
                                <td>{invoice.invoice_date?.slice(0, 10)}</td>
                                <td>{invoice.grand_total}</td>
                                <td>{invoice.paid_amount}</td>
                                <td>{invoice.balance_due}</td>
                                <td>{invoice.payment_status}</td>
                            </tr>
                        ))}

                        {unpaidInvoices.length === 0 && (
                            <tr>
                                <td colSpan="7">No unpaid invoices found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="form-card">
                <h2>Customer Statement</h2>

                {statementError && <div className="error-message">{statementError}</div>}

                <div className="form-grid">
                    <label>
                        Client
                        <select
                            value={selectedClientId}
                            onChange={(event) => setSelectedClientId(event.target.value)}
                        >
                            <option value="">Select client</option>

                            {clients.map((client) => (
                                <option key={client.id} value={client.id}>
                                    {client.name} - {client.contact_number}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={loadStatement}
                    disabled={statementLoading}
                >
                    {statementLoading ? 'Loading...' : 'Load Statement'}
                </button>

                {statement && (
                    <div className="statement-box">
                        <h3>{statement.client.name}</h3>

                        <div className="totals-box">
                            <div>
                                <span>Total Sales</span>
                                <strong>{statement.summary.total_sales.toFixed(2)}</strong>
                            </div>

                            <div>
                                <span>Total Paid</span>
                                <strong>{statement.summary.total_paid.toFixed(2)}</strong>
                            </div>

                            <div>
                                <span>Total Balance</span>
                                <strong>{statement.summary.total_balance.toFixed(2)}</strong>
                            </div>
                        </div>

                        <h3>Invoices</h3>

                        <div className="table-card">
                            <table>
                                <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Date</th>
                                    <th>Total</th>
                                    <th>Paid</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                </tr>
                                </thead>

                                <tbody>
                                {statement.invoices.map((invoice) => (
                                    <tr key={invoice.id}>
                                        <td>{invoice.invoice_number}</td>
                                        <td>{invoice.invoice_date?.slice(0, 10)}</td>
                                        <td>{invoice.grand_total}</td>
                                        <td>{invoice.paid_amount}</td>
                                        <td>{invoice.balance_due}</td>
                                        <td>{invoice.payment_status}</td>
                                    </tr>
                                ))}

                                {statement.invoices.length === 0 && (
                                    <tr>
                                        <td colSpan="6">No invoices found.</td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>

                        <h3>Payments</h3>

                        <div className="table-card">
                            <table>
                                <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Method</th>
                                    <th>Notes</th>
                                </tr>
                                </thead>

                                <tbody>
                                {statement.payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td>{payment.invoice_number}</td>
                                        <td>{payment.payment_date?.slice(0, 10)}</td>
                                        <td>{payment.amount}</td>
                                        <td>{payment.payment_method}</td>
                                        <td>{payment.notes}</td>
                                    </tr>
                                ))}

                                {statement.payments.length === 0 && (
                                    <tr>
                                        <td colSpan="5">No payments found.</td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ReportsPage;