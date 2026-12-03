import { apiRequest } from '@/api/api';

export const getUsers = () => apiRequest('/users/');

export const createUser = (payload) =>
  apiRequest('/users/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateUserRole = (id, role) =>
  apiRequest(`/users/${id}/role/`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });