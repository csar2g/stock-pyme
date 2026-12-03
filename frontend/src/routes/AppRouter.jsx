
import { Navigate, Route, Routes } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';

import { ProtectedRoute, RoleRoute } from './guards';
import { rolesFor } from './navigation';

import { LoginPage } from '@/pages/Login/LoginPage';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { CatalogPage } from '@/pages/Catalog/CatalogPage';
import { InventoryPage } from '@/pages/Inventory/InventoryPage';
import { OrdersPage } from '@/pages/Orders/OrdersPage';
import { MovementsPage } from '@/pages/Movements/MovementsPage';
import { UsersPage } from '@/pages/Users/UsersPage';

export function AppRouter() {

  return (
    <Routes>

      {/* Ruta pública */}
      <Route
        path="/login"
        element={<LoginPage />}
      />

      {/* Rutas protegidas */}
      <Route element={<ProtectedRoute />}>

        <Route element={<AppLayout />}>

          {/* Dashboard */}
          <Route
            index
            element={<DashboardPage />}
          />

          {/* Catálogo */}
          <Route element={<RoleRoute allow={rolesFor('/catalogo')} />}>
            <Route
              path="catalogo"
              element={<CatalogPage />}
            />
          </Route>

          {/* Inventario */}
          <Route element={<RoleRoute allow={rolesFor('/inventario')} />}>
            <Route
              path="inventario"
              element={<InventoryPage />}
            />
          </Route>

          {/* Pedidos */}
          <Route element={<RoleRoute allow={rolesFor('/pedidos')} />}>
            <Route
              path="pedidos"
              element={<OrdersPage />}
            />
          </Route>

          {/* Movimientos */}
          <Route element={<RoleRoute allow={rolesFor('/movimientos')} />}>
            <Route
              path="movimientos"
              element={<MovementsPage />}
            />
          </Route>

          {/* Usuarios */}
          <Route element={<RoleRoute allow={rolesFor('/usuarios')} />}>
            <Route
              path="usuarios"
              element={<UsersPage />}
            />
          </Route>

        </Route>

      </Route>

      {/* Rutas inexistentes */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
}

