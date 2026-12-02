const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export function getStoredToken() {
  return (
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token')
  );
}

export async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();

  const headers = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  // El 401 va ANTES del chequeo general de errores
  if (response.status === 401) {
    localStorage.removeItem('access_token');
    sessionStorage.removeItem('access_token');
    window.location.href = '/login';
    throw new Error('Sesión expirada');
  }

	if (!response.ok) {
	  console.error('API error', response.status, data);
	  throw new Error(
		data.detail ||
		  data.email ||
		  data.password ||
		  (Object.keys(data).length ? JSON.stringify(data) : `Error ${response.status}`)
	  );
	}

  return data;
}
