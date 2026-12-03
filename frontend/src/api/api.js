const API_URL = import.meta.env.VITE_API_URL || 'https://stock-pyme.onrender.com';

let refreshRequest;

export function getStoredToken() {
  return (
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token')
  );
}

function getStoredRefreshToken() {
  if (localStorage.getItem('refresh_token')) {
    return { token: localStorage.getItem('refresh_token'), storage: localStorage };
  }
  if (sessionStorage.getItem('refresh_token')) {
    return { token: sessionStorage.getItem('refresh_token'), storage: sessionStorage };
  }
  return null;
}

function clearSession() {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem('cip.session');
    storage.removeItem('access_token');
    storage.removeItem('refresh_token');
  }
  window.dispatchEvent(new Event('cip:session-expired'));
}

async function refreshAccessToken() {
  const stored = getStoredRefreshToken();
  if (!stored) return null;

  if (!refreshRequest) {
    refreshRequest = fetch(`${API_URL}/users/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: stored.token }),
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.access) return null;
        stored.storage.setItem('access_token', data.access);
        if (data.refresh) stored.storage.setItem('refresh_token', data.refresh);
        return data.access;
      })
      .catch(() => null)
      .finally(() => {
        refreshRequest = undefined;
      });
  }

  return refreshRequest;
}

async function sendRequest(endpoint, options, token) {
  const headers = { ...options.headers };
  if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(`${API_URL}${endpoint}`, { ...options, headers });
}

export async function apiRequest(endpoint, options = {}) {
  let token = getStoredToken();
  let response = await sendRequest(endpoint, options, token);

  if (response.status === 401 && token) {
    token = await refreshAccessToken();
    if (token) response = await sendRequest(endpoint, options, token);
    else clearSession();
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    throw new Error(data.detail || 'Sesión expirada. Inicia sesión nuevamente.');
  }

  if (!response.ok) {
    throw new Error(
      data.detail || data.email || data.password ||
      (Object.keys(data).length ? JSON.stringify(data) : `Error ${response.status}`)
    );
  }

  return data;
}
