import { Outlet } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { summary } from '@/data/mock';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import './AppLayout.css';
export function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-layout__main">
        <Topbar />
        <main className="app-layout__content">
          <Outlet />
        </main>
        <footer className="app-layout__footer">
          <span>
            <HelpCircle size={14} /> Datos de ejemplo · Importes en MXN
          </span>
          <span>Última actualización: {summary.lastUpdate}</span>
        </footer>
      </div>
    </div>
  );
}
