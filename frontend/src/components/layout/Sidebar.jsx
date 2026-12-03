
import { NavLink, useNavigate } from 'react-router-dom';

import { ChevronDown, LogOut, Store } from 'lucide-react';

import { Avatar } from '@/components/ui/Avatar';
import { Brand } from '@/components/ui/Brand';

import { useAuth } from '@/context/AuthContext';

import { NAV_ITEMS } from '@/routes/navigation';
import { ROLE_LABELS } from '@/utils/labels';

import './Sidebar.css';


export function Sidebar() {

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  // No mostrar sidebar si no existe una sesión
  if (!user) return null;


  // Filtrar las opciones según el rol del usuario
  const items = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role)
  );


  // Cerrar sesión
  const handleLogout = () => {

    logout();

    navigate('/login', {
      replace: true,
    });

  };


  return (

    <aside className="sidebar">

      {/* LOGOTIPO */}
      <div className="sidebar__brand">
        <Brand />
      </div>


      {/* NEGOCIO ACTUAL */}
      <button
        type="button"
        className="sidebar__business"
        aria-label="Negocio actual"
        title={user.tenant_name || 'Mi negocio'}
      >

        <Store size={20} />

        <span>

          <strong>
            {user.tenant_name || 'Mi negocio'}
          </strong>

          <small>
            {user.email}
          </small>

        </span>

        <ChevronDown size={16} />

      </button>


      {/* NAVEGACIÓN */}
      <p className="sidebar__section">
        MI NEGOCIO
      </p>

      <nav
        className="sidebar__nav"
        aria-label="Principal"
      >

        {items.map(({ path, label, icon: Icon }) => (

          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'is-active' : ''}`
            }
          >

            <Icon size={18} />

            <span>
              {label}
            </span>

          </NavLink>

        ))}

      </nav>


      {/* USUARIO AUTENTICADO */}
      <div className="sidebar__user">

        <Avatar name={user.name || user.email} />

        <span className="sidebar__user-details">

          <strong>
            {user.name || user.email}
          </strong>

          <small>
            {ROLE_LABELS[user.role] || user.role}
          </small>

        </span>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
        >

          <LogOut size={18} />

        </button>

      </div>

    </aside>

  );

}

