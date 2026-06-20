import apiClient from './apiClient';

export const getProductsRequest = async () => {
    const response = await apiClient.get('/products');

    return response.data;
};

export const createProductRequest = async (productData) => {
    const response = await apiClient.post('/products', productData);

    return response.data;
};

export const updateProductRequest = async (id, productData) => {
    const response = await apiClient.put(`/products/${id}`, productData);

    return response.data;
};

export const deleteProductRequest = async (id) => {
    const response = await apiClient.delete(`/products/${id}`);

    return response.data;
};