import { apiRequest } from '@/api/api';

const toQuery = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null),
  ).toString();
  return qs ? `?${qs}` : '';
};

const post = (path, body) =>
  apiRequest(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });

export const getOrders = (params) => apiRequest(`/pedidos/orders/${toQuery(params)}`);
export const getOrdersSummary = () => apiRequest('/pedidos/orders/summary/');
export const getOrder = (id) => apiRequest(`/pedidos/orders/${id}/`);
export const createOrder = (payload) => post('/pedidos/orders/', payload);
export const advanceOrder = (id) => post(`/pedidos/orders/${id}/advance/`);
export const cancelOrder = (id) => post(`/pedidos/orders/${id}/cancel/`);
