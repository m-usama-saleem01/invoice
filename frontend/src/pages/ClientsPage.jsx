import { useEffect, useState } from 'react';
import { hasPermission } from '../utils/permissions';
import {
    createClientRequest,
    deleteClientRequest,
    getClientsRequest,
    updateClientRequest,
} from '../api/clientApi';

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
    const [editingClientId, setEditingClientId] = useState(null);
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

    const startEdit = (client) => {
        setEditingClientId(client.id);
        setShowForm(true);

        setFormData({
            client_type: client.client_type || 'person',
            name: client.name || '',
            father_name: client.father_name || '',
            cnic: client.cnic || '',
            contact_number: client.contact_number || '',
            email: client.email || '',
            address: client.address || '',
            dob: client.dob ? client.dob.slice(0, 10) : '',
            landline: client.landline || '',
            tax_status: client.tax_status || 'non_filer',
        });
    };

    const resetForm = () => {
        setEditingClientId(null);
        setFormData(emptyForm);
        setShowForm(false);
        setFormError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError('');
        setSaving(true);

        try {
            if (editingClientId) {
                await updateClientRequest(editingClientId, formData);
            } else {
                await createClientRequest(formData);
            }

            resetForm();
            await loadClients();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to save client');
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
                {hasPermission('create_clients') && (
                    <button
                        type="button"
                        onClick={() => {
                            if (showForm) {
                                resetForm();
                            } else {
                                setShowForm(true);
                            }
                        }}
                    >
                        {showForm ? 'Close Form' : 'Add Client'}
                    </button>
                )}
            </div>

            {showForm && (
                <form className="form-card" onSubmit={handleSubmit}>
                    <h2>{editingClientId ? 'Edit Client' : 'Add Client'}</h2>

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
                            {saving ? 'Saving...' : editingClientId ? 'Update Client' : 'Save Client'}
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
                            <th>Actions</th>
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
                                <td>
                                    <div className="table-actions">
                                        {hasPermission('edit_clients') && (
                                            <button type="button" onClick={() => startEdit(client)}>
                                                Edit
                                            </button>
                                        )}

                                        {hasPermission('delete_clients') && (
                                            <button type="button" onClick={() => handleDelete(client)}>
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {clients.length === 0 && (
                            <tr>
                                <td colSpan="7">No clients found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

const handleDelete = async (client) => {
    const confirmed = window.confirm(`Delete client "${client.name}"?`);

    if (!confirmed) {
        return;
    }

    try {
        await deleteClientRequest(client.id);
        await loadClients();
    } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete client');
    }
};

export default ClientsPage;