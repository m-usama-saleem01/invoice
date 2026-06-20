import apiClient from './apiClient';

export const loginRequest = async (email, password) => {
    const response = await apiClient.post('/auth/login', {
        email,
        password,
    });

    return response.data;
};