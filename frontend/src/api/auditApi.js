import apiClient from './apiClient';

export const getAuditLogsRequest = async () => {
    const response = await apiClient.get('/audit-logs');

    return response.data;
};