import apiClient from './apiClient';

export const getInvoicesRequest = async () => {
    const response = await apiClient.get('/invoices');

    return response.data;
};

export const getInvoiceRequest = async (id) => {
    const response = await apiClient.get(`/invoices/${id}`);

    return response.data;
};