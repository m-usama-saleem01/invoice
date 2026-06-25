import apiClient from './apiClient';

export const getUsersRequest = async () => {
    const response = await apiClient.get('/users');

    return response.data;
};

export const getRolesRequest = async () => {
    const response = await apiClient.get('/roles');

    return response.data;
};

export const createUserRequest = async (userData) => {
    const response = await apiClient.post('/users', userData);

    return response.data;
};

export const updateUserRequest = async (id, userData) => {
    const response = await apiClient.put(`/users/${id}`, userData);

    return response.data;
};

export const updateUserStatusRequest = async (id, isActive) => {
    const response = await apiClient.patch(`/users/${id}/status`, {
        is_active: isActive,
    });

    return response.data;
};