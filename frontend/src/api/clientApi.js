import apiClient from './apiClient';

export const getClientsRequest = async () => {
    const response = await apiClient.get('/clients');

    return response.data;
};

export const createClientRequest = async (clientData) => {
    const response = await apiClient.post('/clients', clientData);

    return response.data;
};