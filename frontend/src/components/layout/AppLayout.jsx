import { Link, Outlet, useNavigate } from 'react-router-dom';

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
                    <Link to="/clients">Clients</Link>
                    <Link to="/products">Products</Link>
                    <Link to="/quotations">Quotations</Link>
                    <Link to="/invoices">Invoices</Link>
                    <Link to="/reports">Reports</Link>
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