import { apiRequest } from '@/api/api';

export const getDashboard = () => apiRequest('/panel/dashboard/');
