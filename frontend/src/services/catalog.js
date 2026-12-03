import { apiRequest } from '@/api/api';

const toQuery = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null),
  ).toString();
  return qs ? `?${qs}` : '';
};

const send = (path, method, body) =>
  apiRequest(path, { method, body: body ? JSON.stringify(body) : undefined });

export const getCatalogProducts = (params) => apiRequest(`/catalogo/products/${toQuery(params)}`);
export const getCatalogSummary = () => apiRequest('/catalogo/products/summary/');
export const createCatalogProduct = (payload) => send('/catalogo/products/', 'POST', payload);
export const updateCatalogProduct = (id, payload) => send(`/catalogo/products/${id}/`, 'PATCH', payload);

export const getCatalogCategories = () => apiRequest('/catalogo/categories/');
export const createCategory = (name) => send('/catalogo/categories/', 'POST', { name });
export const updateCategory = (id, name) => send(`/catalogo/categories/${id}/`, 'PATCH', { name });
export const deleteCategory = (id) => send(`/catalogo/categories/${id}/`, 'DELETE');
