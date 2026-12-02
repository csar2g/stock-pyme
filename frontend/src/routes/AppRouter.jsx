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
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route element={<RoleRoute allow={rolesFor('/catalogo')} />}>
            <Route path="catalogo" element={<CatalogPage />} />
          </Route>
          <Route element={<RoleRoute allow={rolesFor('/inventario')} />}>
            <Route path="inventario" element={<InventoryPage />} />
          </Route>
          <Route element={<RoleRoute allow={rolesFor('/pedidos')} />}>
            <Route path="pedidos" element={<OrdersPage />} />
          </Route>
          <Route element={<RoleRoute allow={rolesFor('/movimientos')} />}>
            <Route path="movimientos" element={<MovementsPage />} />
          </Route>
          <Route element={<RoleRoute allow={rolesFor('/usuarios')} />}>
            <Route path="usuarios" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
