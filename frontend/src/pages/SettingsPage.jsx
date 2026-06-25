import { useEffect, useState } from 'react';

import {
    getSettingsRequest,
    updateSettingsRequest,
} from '../api/settingsApi';

const emptyForm = {
    company_name: '',
    address: '',
    phone: '',
    email: '',
    tax_number: '',
    logo_url: '',
};

function SettingsPage() {
    const [formData, setFormData] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const loadSettings = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getSettingsRequest();

            setFormData(data.settings || emptyForm);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSettings();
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

        setSaving(true);
        setMessage('');
        setError('');

        try {
            const data = await updateSettingsRequest(formData);

            setFormData(data.settings);
            setMessage('Settings saved successfully');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading settings...</p>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Settings</h1>
                    <p>Manage company information used on quotations and invoices.</p>
                </div>
            </div>

            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}

            <form className="form-card" onSubmit={handleSubmit}>
                <div className="form-grid">
                    <label>
                        Company Name *
                        <input
                            name="company_name"
                            value={formData.company_name}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Phone
                        <input
                            name="phone"
                            value={formData.phone || ''}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Email
                        <input
                            type="email"
                            name="email"
                            value={formData.email || ''}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Tax Number
                        <input
                            name="tax_number"
                            value={formData.tax_number || ''}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="full-width">
                        Address
                        <textarea
                            name="address"
                            value={formData.address || ''}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="full-width">
                        Logo URL
                        <input
                            name="logo_url"
                            value={formData.logo_url || ''}
                            onChange={handleChange}
                        />
                    </label>
                </div>

                <div className="form-actions">
                    <button type="submit" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default SettingsPage;