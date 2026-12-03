
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const STORAGE_KEY = 'cip.session';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const AuthContext = createContext(null);


// ==========================================
// RECUPERAR SESION
// ==========================================

function readSession() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      sessionStorage.getItem(STORAGE_KEY);

    return raw ? JSON.parse(raw) : null;

  } catch {
    return null;
  }
}


// ==========================================
// AUTH PROVIDER
// ==========================================

export function AuthProvider({ children }) {

  const [user, setUser] = useState(readSession);

  useEffect(() => {
    const handleSessionExpired = () => setUser(null);
    window.addEventListener('cip:session-expired', handleSessionExpired);
    return () => window.removeEventListener('cip:session-expired', handleSessionExpired);
  }, []);


  // ==========================================
  // INICIAR SESION
  // ==========================================

  const login = useCallback(async (email, password, remember = true) => {

    if (!email.trim() || !password) {
      throw new Error('Correo o contraseña incorrectos.');
    }

    try {

      const response = await fetch(`${API_URL}/users/login/`, {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),

      });

      const data = await response.json().catch(() => ({}));

      // Manejar errores del backend
      if (!response.ok) {

        throw new Error(
          data.detail ||
          data.email ||
          data.password ||
          'No pudimos iniciar tu sesión. Inténtalo de nuevo.'
        );

      }

      // Verificar que Django haya devuelto los datos necesarios
      if (!data.access || !data.refresh || !data.user) {
        throw new Error('El servidor devolvió una respuesta incompleta.');
      }

      // Datos del usuario autenticado
      const authenticatedUser = {
        id: data.user.id,
        name: data.user.name,
        first_name: data.user.first_name,
        last_name: data.user.last_name,
        email: data.user.email,
        role: data.user.role,
        status: data.user.status,
        tenant_id: data.user.tenant_id,
        tenant_name: data.user.tenant_name,
      };

      // Guardar sesión y tokens
      const storage = remember ? localStorage : sessionStorage;
      const otherStorage = remember ? sessionStorage : localStorage;

      // Eliminar sesiones anteriores
      otherStorage.removeItem(STORAGE_KEY);
      otherStorage.removeItem('access_token');
      otherStorage.removeItem('refresh_token');

      // Guardar información de la sesión
      storage.setItem(
        STORAGE_KEY,
        JSON.stringify(authenticatedUser)
      );

      storage.setItem('access_token', data.access);
      storage.setItem('refresh_token', data.refresh);

      // Actualizar estado global
      setUser(authenticatedUser);

      return authenticatedUser;

    } catch (error) {

      if (error instanceof TypeError) {
        throw new Error(
          'No se pudo conectar con el servidor. Comprueba que Django esté funcionando.'
        );
      }

      throw error;

    }

  }, []);


  // ==========================================
  // CERRAR SESION
  // ==========================================

  const logout = useCallback(() => {

    setUser(null);

    try {

      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');

      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('refresh_token');

    } catch {
      // Almacenamiento no disponible
    }

  }, []);


  // ==========================================
  // VALOR DEL CONTEXTO
  // ==========================================

  const value = useMemo(() => ({

    user,

    login,

    logout,

    isAuthenticated: !!user,

  }), [user, login, logout]);


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

}


// ==========================================
// AUTH HOOK
// ==========================================

export function useAuth() {

  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }

  return ctx;

}

