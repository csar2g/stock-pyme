import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { users } from '@/data/mock';
const STORAGE_KEY = 'cip.session';
const AuthContext = createContext(null);
function readSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  /**
   * MOCK: acepta cualquier correo/contraseña. Si el correo coincide con un usuario de ejemplo
   * usa ese rol; si no, entra como administrador.
   * TODO: reemplazar por una llamada real a la API de autenticación.
   */
  const login = useCallback(async (email, password, remember) => {
    await new Promise((r) => setTimeout(r, 400));
    if (!email.trim() || !password) throw new Error('Correo o contraseña incorrectos.');
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? users[0];
    setUser(found);
    try {
      (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(found));
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);
  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
