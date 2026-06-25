import apiClient from './apiClient';

export const getSettingsRequest = async () => {
    const response = await apiClient.get('/settings');

    return response.data;
};

export const updateSettingsRequest = async (settingsData) => {
    const response = await apiClient.put('/settings', settingsData);

    return response.data;
};