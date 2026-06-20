import { useEffect, useState } from 'react';

import { createClientRequest, getClientsRequest } from '../api/clientApi';

const emptyForm = {
    client_type: 'person',
    name: '',
    father_name: '',
    cnic: '',
    contact_number: '',
    email: '',
    address: '',
    dob: '',
    landline: '',
    tax_status: 'non_filer',
};

function ClientsPage() {
    const [clients, setClients] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');

    const loadClients = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getClientsRequest();

            setClients(data.clients);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load clients');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadClients();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError('');
        setSaving(true);

        try {
            await createClientRequest(formData);

            setFormData(emptyForm);
            setShowForm(false);
            await loadClients();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to create client');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Clients</h1>
                    <p>Manage customers and company clients.</p>
                </div>

                <button type="button" onClick={() => setShowForm((current) => !current)}>
                    {showForm ? 'Close Form' : 'Add Client'}
                </button>
            </div>

            {showForm && (
                <form className="form-card" onSubmit={handleSubmit}>
                    <h2>Add Client</h2>

                    {formError && <div className="error-message">{formError}</div>}

                    <div className="form-grid">
                        <label>
                            Client Type
                            <select
                                name="client_type"
                                value={formData.client_type}
                                onChange={handleChange}
                            >
                                <option value="person">Person</option>
                                <option value="company">Company</option>
                            </select>
                        </label>

                        <label>
                            Name *
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Father Name
                            <input
                                name="father_name"
                                value={formData.father_name}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            CNIC *
                            <input
                                name="cnic"
                                value={formData.cnic}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Contact Number *
                            <input
                                name="contact_number"
                                value={formData.contact_number}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Email *
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            DOB
                            <input
                                type="date"
                                name="dob"
                                value={formData.dob}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Landline
                            <input
                                name="landline"
                                value={formData.landline}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Tax Status
                            <select
                                name="tax_status"
                                value={formData.tax_status}
                                onChange={handleChange}
                            >
                                <option value="filer">Filer</option>
                                <option value="non_filer">Non Filer</option>
                            </select>
                        </label>

                        <label className="full-width">
                            Address
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </label>
                    </div>

                    <div className="form-actions">
                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Client'}
                        </button>
                    </div>
                </form>
            )}

            {loading && <p>Loading clients...</p>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && (
                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Name</th>
                            <th>Type</th>
                            <th>CNIC</th>
                            <th>Contact</th>
                            <th>Email</th>
                            <th>Tax Status</th>
                        </tr>
                        </thead>

                        <tbody>
                        {clients.map((client) => (
                            <tr key={client.id}>
                                <td>{client.name}</td>
                                <td>{client.client_type}</td>
                                <td>{client.cnic}</td>
                                <td>{client.contact_number}</td>
                                <td>{client.email}</td>
                                <td>{client.tax_status}</td>
                            </tr>
                        ))}

                        {clients.length === 0 && (
                            <tr>
                                <td colSpan="6">No clients found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ClientsPage;