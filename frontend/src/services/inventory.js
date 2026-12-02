import { apiRequest } from '@/api/api';

export const getProducts = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  ).toString();
  return apiRequest(`/inventario/products/${qs ? `?${qs}` : ''}`);
};

export const getSummary = () => apiRequest('/inventario/products/summary/');

export const getCategories = () => apiRequest('/inventario/products/categories/');

export const adjustStock = (id, quantity) =>
  apiRequest(`/inventario/products/${id}/adjust/`, {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  });
