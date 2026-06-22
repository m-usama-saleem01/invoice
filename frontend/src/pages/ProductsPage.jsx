import { useEffect, useState } from 'react';
import { hasPermission } from '../utils/permissions';

import {
    createProductRequest,
    deleteProductRequest,
    getProductsRequest,
    updateProductRequest,
} from '../api/productApi';

const emptyForm = {
    product_type: 'physical',
    name: '',
    price: '',
    description: '',
    stock_quantity: 0,
};

function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [editingProductId, setEditingProductId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getProductsRequest();

            setProducts(data.products);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setEditingProductId(null);
        setFormData(emptyForm);
        setShowForm(false);
        setFormError('');
    };

    const startEdit = (product) => {
        setEditingProductId(product.id);
        setShowForm(true);

        setFormData({
            product_type: product.product_type || 'physical',
            name: product.name || '',
            price: product.price || '',
            description: product.description || '',
            stock_quantity: product.stock_quantity || 0,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError('');
        setSaving(true);

        try {
            if (editingProductId) {
                await updateProductRequest(editingProductId, formData);
            } else {
                await createProductRequest(formData);
            }

            resetForm();
            await loadProducts();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (product) => {
        const confirmed = window.confirm(`Delete product "${product.name}"?`);

        if (!confirmed) {
            return;
        }

        try {
            await deleteProductRequest(product.id);
            await loadProducts();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete product');
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Products & Services</h1>
                    <p>Manage physical products, services, prices, and stock.</p>
                </div>
                {hasPermission('create_products') && (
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
                        {showForm ? 'Close Form' : 'Add Product'}
                    </button>
                )}
            </div>

            {showForm && (
                <form className="form-card" onSubmit={handleSubmit}>
                    <h2>{editingProductId ? 'Edit Product' : 'Add Product'}</h2>

                    {formError && <div className="error-message">{formError}</div>}

                    <div className="form-grid">
                        <label>
                            Type
                            <select
                                name="product_type"
                                value={formData.product_type}
                                onChange={handleChange}
                            >
                                <option value="physical">Physical Product</option>
                                <option value="service">Service</option>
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
                            Price *
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                            />
                        </label>

                        {formData.product_type === 'physical' && (
                            <label>
                                Stock Quantity
                                <input
                                    type="number"
                                    min="0"
                                    name="stock_quantity"
                                    value={formData.stock_quantity}
                                    onChange={handleChange}
                                />
                            </label>
                        )}

                        <label className="full-width">
                            Description
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </label>
                    </div>

                    <div className="form-actions">
                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : editingProductId ? 'Update Product' : 'Save Product'}
                        </button>
                    </div>
                </form>
            )}

            {loading && <p>Loading products...</p>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && (
                <div className="table-card">
                    <table>
                        <thead>
                        <tr>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {products.map((product) => (
                            <tr key={product.id}>
                                <td>{product.name}</td>
                                <td>{product.product_type}</td>
                                <td>{product.price}</td>
                                <td>
                                    {product.product_type === 'physical'
                                        ? product.stock_quantity
                                        : '-'}
                                </td>
                                <td>{product.description}</td>
                                <td>
                                    <div className="table-actions">
                                        {hasPermission('edit_products') && (
                                            <button type="button" onClick={() => startEdit(product)}>
                                                Edit
                                            </button>
                                        )}

                                        {hasPermission('delete_products') && (
                                            <button type="button" onClick={() => handleDelete(product)}>
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {products.length === 0 && (
                            <tr>
                                <td colSpan="6">No products found.</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ProductsPage;