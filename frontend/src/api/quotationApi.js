import apiClient from './apiClient';

export const getQuotationsRequest = async () => {
    const response = await apiClient.get('/quotations');

    return response.data;
};

export const getQuotationRequest = async (id) => {
    const response = await apiClient.get(`/quotations/${id}`);

    return response.data;
};

export const createQuotationRequest = async (quotationData) => {
    const response = await apiClient.post('/quotations', quotationData);

    return response.data;
};
export const convertQuotationToInvoiceRequest = async (id) => {
    const response = await apiClient.post(`/quotations/${id}/convert-to-invoice`);

    return response.data;
};