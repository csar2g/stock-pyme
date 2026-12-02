import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { business } from '@/data/mock';
import { findNavItem } from '@/routes/navigation';
import { formatLongDate } from '@/utils/format';
import './Topbar.css';
export function Topbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const current = findNavItem(pathname);
  return (
    <div className="topbar">
      <nav aria-label="Ruta de navegación" className="topbar__crumbs">
        <span>{business.shortName}</span>
        <span aria-hidden="true">/</span>
        <strong>{current?.label ?? ''}</strong>
      </nav>
      <div className="topbar__right">
        <time>{formatLongDate(new Date())}</time>
        <span className="topbar__divider" />
        <button type="button" aria-label="Notificaciones">
          <Bell size={18} />
        </button>
        {user && <Avatar name={user.name} />}
      </div>
    </div>
  );
}
