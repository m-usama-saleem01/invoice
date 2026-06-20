import apiClient from './apiClient';

export const getClientsRequest = async () => {
    const response = await apiClient.get('/clients');

    return response.data;
};

export const createClientRequest = async (clientData) => {
    const response = await apiClient.post('/clients', clientData);

    return response.data;
};

export const updateClientRequest = async (id, clientData) => {
    const response = await apiClient.put(`/clients/${id}`, clientData);

    return response.data;
};

export const deleteClientRequest = async (id) => {
    const response = await apiClient.delete(`/clients/${id}`);

    return response.data;
};