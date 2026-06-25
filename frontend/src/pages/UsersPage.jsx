import { useEffect, useState } from 'react';

import {
    createUserRequest,
    getRolesRequest,
    getUsersRequest,
    updateUserRequest,
    updateUserStatusRequest,
} from '../api/userApi';

const emptyForm = {
    name: '',
    email: '',
    password: '',
    role_id: '',
};

function UsersPage() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [editingUserId, setEditingUserId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');

            const [usersData, rolesData] = await Promise.all([
                getUsersRequest(),
                getRolesRequest(),
            ]);

            setUsers(usersData.users);
            setRoles(rolesData.roles);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setEditingUserId(null);
        setFormData(emptyForm);
        setShowForm(false);
        setFormError('');
    };

    const startEdit = (user) => {
        setEditingUserId(user.id);
        setShowForm(true);

        setFormData({
            name: user.name || '',
            email: user.email || '',
            password: '',
            role_id: user.role_id || '',
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError('');
        setSaving(true);

        try {
            if (editingUserId) {
                await updateUserRequest(editingUserId, {
                    name: formData.name,
                    email: formData.email,
                    role_id: formData.role_id,
                });
            } else {
                await createUserRequest(formData);
            }

            resetForm();
            await loadData();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to save user');
        } finally {
            setSaving(false);
        }
    };

    const toggleStatus = async (user) => {
        try {
            await updateUserStatusRequest(user.id, !user.is_active);
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update user status');
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Users</h1>
                    <p>Create users and assign roles.</p>
                </div>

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
                    {showForm ? 'Close Form' : 'Add User'}
                </button>
            </div>

            {showForm && (
                <form className="form-card" onSubmit={handleSubmit}>
                    <h2>{editingUserId ? 'Edit User' : 'Add User'}</h2>

                    {formError && <div className="error-message">{formError}</div>}

                    <div className="form-grid">
                        <label>
                            Name *
                            <input
                                name="name"
                                value={formData.name}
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

                        {!editingUserId && (
                            <label>
                                Password *
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </label>
                        )}

                        <label>
                            Role *
                            <select
                                name="role_id"
                                value={formData.role_id}
                                onChange={handleChange}
                            >
                                <option value="">Select role</option>

                                {roles.map((role) => (
                                    <option key={role.id} value={role.id}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="form-actions">
                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : editingUserId ? 'Update User' : 'Save User'}
                        </button>
                    </div>
                </form>
            )}

            {loading && <p>Loading users...</p>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && (
                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.role_name}</td>
                                <td>{user.is_active ? 'Active' : 'Inactive'}</td>
                                <td>{user.created_at?.slice(0, 10)}</td>
                                <td>
                                    <div className="table-actions">
                                        <button type="button" onClick={() => startEdit(user)}>
                                            Edit
                                        </button>

                                        <button type="button" onClick={() => toggleStatus(user)}>
                                            {user.is_active ? 'Deactivate' : 'Activate'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {users.length === 0 && (
                            <tr>
                                <td colSpan="6">No users found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default UsersPage;