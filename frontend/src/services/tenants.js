import { apiRequest } from '@/api/api';

export const registerTenant = (payload) =>
  apiRequest('/tenants/register/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });