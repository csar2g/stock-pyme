import { NavLink } from 'react-router-dom';
import { ChevronDown, LogOut, Store } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/components/ui/Brand';
import { useAuth } from '@/context/AuthContext';
import { business, orders } from '@/data/mock';
import { NAV_ITEMS } from '@/routes/navigation';
import { ROLE_LABELS } from '@/utils/labels';
import './Sidebar.css';
const pendingOrders = orders.filter((o) => o.status !== 'entregado').length;
export function Sidebar() {
  const { user, logout } = useAuth();
  if (!user) return null;
  const items = NAV_ITEMS.filter((i) => i.roles.includes(user.role));
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <Brand />
      </div>

      <button type="button" className="sidebar__business" aria-label="Cambiar de negocio o sucursal">
        <Store size={20} />
        <span>
          <strong>{business.name}</strong>
          <small>{business.branch}</small>
        </span>
        <ChevronDown size={16} />
      </button>

      <p className="sidebar__section">MI NEGOCIO</p>
      <nav className="sidebar__nav" aria-label="Principal">
        {items.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
            {path === '/pedidos' && pendingOrders > 0 && (
              <span className="sidebar__count">{pendingOrders}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__user">
        <Avatar name={user.name} />
        <span>
          <strong>{user.name}</strong>
          <small>{ROLE_LABELS[user.role]}</small>
        </span>
        <button type="button" onClick={logout} aria-label="Cerrar sesión">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
