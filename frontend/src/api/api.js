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

  if (!response.ok) {
    throw new Error(
      data.detail ||
      data.email ||
      data.password ||
      'Ocurrió un error al comunicarse con el servidor.'
    );
  }

  return data;
}

