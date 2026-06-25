import { useEffect, useState } from 'react';

import { getAuditLogsRequest } from '../api/auditApi';

function AuditLogsPage() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadAuditLogs = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getAuditLogsRequest();

            setLogs(data.logs);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAuditLogs();
    }, []);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Audit Logs</h1>
                    <p>Review important system actions.</p>
                </div>
            </div>

            {loading && <p>Loading audit logs...</p>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && (
                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Date</th>
                            <th>User</th>
                            <th>Action</th>
                            <th>Entity</th>
                            <th>Entity ID</th>
                            <th>Details</th>
                        </tr>
                        </thead>

                        <tbody>
                        {logs.map((log) => (
                            <tr key={log.id}>
                                <td>{log.created_at?.slice(0, 19).replace('T', ' ')}</td>
                                <td>{log.user_name || log.user_email || '-'}</td>
                                <td>{log.action}</td>
                                <td>{log.entity_type}</td>
                                <td>{log.entity_id}</td>
                                <td>{log.details}</td>
                            </tr>
                        ))}

                        {logs.length === 0 && (
                            <tr>
                                <td colSpan="6">No audit logs found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AuditLogsPage;