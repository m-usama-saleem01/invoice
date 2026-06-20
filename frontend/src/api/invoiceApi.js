import apiClient from './apiClient';

export const getInvoicesRequest = async () => {
    const response = await apiClient.get('/invoices');

    return response.data;
};

export const getInvoiceRequest = async (id) => {
    const response = await apiClient.get(`/invoices/${id}`);

    return response.data;
};

export const getInvoicePaymentsRequest = async (id) => {
    const response = await apiClient.get(`/invoices/${id}/payments`);

    return response.data;
};

export const applyInvoicePaymentRequest = async (id, paymentData) => {
    const response = await apiClient.post(`/invoices/${id}/payments`, paymentData);

    return response.data;
};