import apiClient from './apiClient';

export const getCustomerSalesReportRequest = async () => {
    const response = await apiClient.get('/reports/customer-sales');

    return response.data;
};

export const getUnpaidInvoicesReportRequest = async () => {
    const response = await apiClient.get('/reports/unpaid-invoices');

    return response.data;
};

export const getCustomerStatementRequest = async (clientId) => {
    const response = await apiClient.get(`/reports/customer-statement/${clientId}`);

    return response.data;
};

export const getDashboardSummaryRequest = async () => {
    const response = await apiClient.get('/reports/dashboard-summary');

    return response.data;
};