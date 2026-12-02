import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/context/AuthContext';

export function ProtectedRoute() {

  const { user } = useAuth();

  const location = useLocation();

  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );

  }

  return <Outlet />;
}

export function RoleRoute({ allow = [] }) {

  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allow.includes(user.role)) {

    return (
      <Navigate
        to="/"
        replace
      />
    );

  }

  return <Outlet />;
}

