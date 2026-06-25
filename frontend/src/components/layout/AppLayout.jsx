import { Link, Outlet, useNavigate } from 'react-router-dom';
import { hasPermission } from '../../utils/permissions';

function AppLayout() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <h2>Invoice</h2>

                <nav>
                    <Link to="/dashboard">Dashboard</Link>

                    {hasPermission('view_clients') && (
                        <Link to="/clients">Clients</Link>
                    )}

                    {hasPermission('view_products') && (
                        <Link to="/products">Products</Link>
                    )}

                    {hasPermission('view_quotations') && (
                        <Link to="/quotations">Quotations</Link>
                    )}

                    {hasPermission('view_invoices') && (
                        <Link to="/invoices">Invoices</Link>
                    )}

                    {hasPermission('view_reports') && (
                        <Link to="/reports">Reports</Link>
                    )}

                    {hasPermission('view_audit_logs') && (
                        <Link to="/audit-logs">Audit Logs</Link>
                    )}

                    {hasPermission('manage_users') && (
                        <Link to="/users">Users</Link>
                    )}

                    {hasPermission('manage_settings') && (
                        <Link to="/settings">Settings</Link>
                    )}
                </nav>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <strong>{user.name}</strong>
                        <span>{user.role}</span>
                    </div>

                    <button type="button" onClick={handleLogout}>
                        Logout
                    </button>
                </header>

                <section className="page-content">
                    <Outlet />
                </section>
            </main>
        </div>
    );
}

export default AppLayout;