import { apiRequest } from '@/api/api';

const toQuery = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null),
  ).toString();
  return qs ? `?${qs}` : '';
};

export const getMovements = (params) => apiRequest(`/movimientos/movements/${toQuery(params)}`);
export const getMovementsSummary = () => apiRequest('/movimientos/movements/summary/');
export const getResponsibles = () => apiRequest('/movimientos/movements/responsibles/');
export const createMovement = (payload) =>
  apiRequest('/movimientos/movements/', { method: 'POST', body: JSON.stringify(payload) });
