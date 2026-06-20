import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getClientsRequest } from '../api/clientApi';
import { getProductsRequest } from '../api/productApi';
import { createQuotationRequest } from '../api/quotationApi';

const emptyItem = {
    product_id: '',
    item_name: '',
    description: '',
    quantity: 1,
    unit_price: 0,
    tax_rate: 0,
    subscription_type: '',
};

function QuotationFormPage() {
    const navigate = useNavigate();

    const [clients, setClients] = useState([]);
    const [products, setProducts] = useState([]);
    const [clientId, setClientId] = useState('');
    const [discount, setDiscount] = useState(0);
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [loadingData, setLoadingData] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const loadData = async () => {
        try {
            setLoadingData(true);
            setError('');

            const [clientsData, productsData] = await Promise.all([
                getClientsRequest(),
                getProductsRequest(),
            ]);

            setClients(clientsData.clients);
            setProducts(productsData.products);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load form data');
        } finally {
            setLoadingData(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const totals = useMemo(() => {
        let subtotal = 0;
        let taxTotal = 0;

        items.forEach((item) => {
            const quantity = Number(item.quantity || 0);
            const unitPrice = Number(item.unit_price || 0);
            const taxRate = Number(item.tax_rate || 0);

            const beforeTax = quantity * unitPrice;
            const taxAmount = beforeTax * (taxRate / 100);

            subtotal += beforeTax;
            taxTotal += taxAmount;
        });

        const finalDiscount = Number(discount || 0);
        const grandTotal = subtotal + taxTotal - finalDiscount;

        return {
            subtotal,
            taxTotal,
            grandTotal,
        };
    }, [items, discount]);

    const handleItemChange = (index, field, value) => {
        setItems((currentItems) =>
            currentItems.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        [field]: value,
                    }
                    : item
            )
        );
    };

    const handleProductSelect = (index, productId) => {
        const selectedProduct = products.find(
            (product) => String(product.id) === String(productId)
        );

        if (!selectedProduct) {
            handleItemChange(index, 'product_id', '');
            return;
        }

        setItems((currentItems) =>
            currentItems.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        product_id: selectedProduct.id,
                        item_name: selectedProduct.name,
                        description: selectedProduct.description || '',
                        unit_price: selectedProduct.price,
                        subscription_type:
                            selectedProduct.product_type === 'service' ? 'monthly' : '',
                    }
                    : item
            )
        );
    };

    const addItem = () => {
        setItems((currentItems) => [...currentItems, { ...emptyItem }]);
    };

    const removeItem = (index) => {
        setItems((currentItems) =>
            currentItems.filter((item, itemIndex) => itemIndex !== index)
        );
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');

        if (!clientId) {
            setError('Please select a client');
            return;
        }

        if (items.length === 0) {
            setError('Please add at least one item');
            return;
        }

        setSaving(true);

        try {
            await createQuotationRequest({
                client_id: clientId,
                discount,
                items: items.map((item) => ({
                    ...item,
                    product_id: item.product_id || null,
                    subscription_type: item.subscription_type || null,
                })),
            });

            navigate('/quotations');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create quotation');
        } finally {
            setSaving(false);
        }
    };

    if (loadingData) {
        return <p>Loading quotation form...</p>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>New Quotation</h1>
                    <p>Select a client and add items to create a quotation.</p>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <form className="form-card" onSubmit={handleSubmit}>
                <div className="form-grid">
                    <label>
                        Client *
                        <select
                            value={clientId}
                            onChange={(event) => setClientId(event.target.value)}
                        >
                            <option value="">Select client</option>
                            {clients.map((client) => (
                                <option key={client.id} value={client.id}>
                                    {client.name} - {client.contact_number}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Discount
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={discount}
                            onChange={(event) => setDiscount(event.target.value)}
                        />
                    </label>
                </div>

                <h2>Items</h2>

                <div className="line-items">
                    {items.map((item, index) => (
                        <div className="line-item-row" key={index}>
                            <label>
                                Product/Service
                                <select
                                    value={item.product_id}
                                    onChange={(event) =>
                                        handleProductSelect(index, event.target.value)
                                    }
                                >
                                    <option value="">Select item</option>
                                    {products.map((product) => (
                                        <option key={product.id} value={product.id}>
                                            {product.name} ({product.product_type})
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Item Name *
                                <input
                                    value={item.item_name}
                                    onChange={(event) =>
                                        handleItemChange(index, 'item_name', event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                Quantity *
                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    value={item.quantity}
                                    onChange={(event) =>
                                        handleItemChange(index, 'quantity', event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                Unit Price *
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.unit_price}
                                    onChange={(event) =>
                                        handleItemChange(index, 'unit_price', event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                Tax %
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.tax_rate}
                                    onChange={(event) =>
                                        handleItemChange(index, 'tax_rate', event.target.value)
                                    }
                                />
                            </label>

                            <label>
                                Subscription
                                <select
                                    value={item.subscription_type}
                                    onChange={(event) =>
                                        handleItemChange(index, 'subscription_type', event.target.value)
                                    }
                                >
                                    <option value="">None</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </label>

                            <label className="full-width">
                                Description
                                <textarea
                                    value={item.description}
                                    onChange={(event) =>
                                        handleItemChange(index, 'description', event.target.value)
                                    }
                                />
                            </label>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => removeItem(index)}
                                disabled={items.length === 1}
                            >
                                Remove Item
                            </button>
                        </div>
                    ))}
                </div>

                <button type="button" className="secondary-button" onClick={addItem}>
                    Add Item
                </button>

                <div className="totals-box">
                    <div>
                        <span>Subtotal</span>
                        <strong>{totals.subtotal.toFixed(2)}</strong>
                    </div>

                    <div>
                        <span>Tax</span>
                        <strong>{totals.taxTotal.toFixed(2)}</strong>
                    </div>

                    <div>
                        <span>Discount</span>
                        <strong>{Number(discount || 0).toFixed(2)}</strong>
                    </div>

                    <div>
                        <span>Grand Total</span>
                        <strong>{totals.grandTotal.toFixed(2)}</strong>
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" disabled={saving}>
                        {saving ? 'Recording...' : 'Record Quotation'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default QuotationFormPage;