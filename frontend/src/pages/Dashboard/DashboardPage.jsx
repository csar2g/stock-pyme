import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Lock,
  Package,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProductCell } from '@/components/ui/ProductCell';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/context/AuthContext';
import { getDashboard } from '@/services/dashboard';
import { formatCurrency, formatShortDateTime, formatSignedQuantity, formatTime } from '@/utils/format';
import { MOVEMENT_TYPE, ORDER_STATUS, STOCK_STATUS } from '@/utils/labels';
import { NewMovementModal } from '../Movements/NewMovementModal';
import './DashboardPage.css';

const EMPTY = {
  business_name: '',
  summary: { products: 0, low_stock: 0, out_of_stock: 0, pending_orders: 0 },
  low_stock: [],
  pending_orders: [],
  recent_movements: [],
};

export function DashboardPage() {
  const { user } = useAuth();
  const displayName = user?.first_name?.trim() || user?.name?.trim() || '';
    const firstName = user?.first_name?.trim() || (
      user?.name && user.name !== user.email ? user.name.split(' ')[0] : ''
    );

  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await getDashboard());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { summary, low_stock: lowStock, pending_orders: pending, recent_movements: recent } = data;
  const belowMin = summary.low_stock - summary.out_of_stock;

  return (
    <>
      <PageHeader
        title={firstName ? `Buen día, ${firstName}` : 'Resumen del negocio'}
        subtitle={`Esto es lo que necesita tu atención${data.business_name ? ` en ${data.business_name}` : ''}.`}
        action={
          <Button size="lg" icon={<Plus size={16} />} onClick={() => setCreating(true)}>
            Registrar movimiento
          </Button>
        }
      />

      {error && <p className="text-danger">No se pudo cargar el panel: {error}</p>}

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Productos en catálogo"
          value={summary.products}
          hint="Productos activos"
          icon={<Package size={16} />}
        />
        <StatCard
          label="Productos por agotarse"
          value={summary.low_stock}
          icon={<AlertTriangle size={16} />}
          iconTone="warning"
          hint={`${summary.out_of_stock} sin existencias`}
          hintTone="warning"
        />
        <StatCard
          label="Pedidos pendientes"
          value={summary.pending_orders}
          hint="Por atender"
          icon={<ShoppingBag size={16} />}
        />
      </section>

      <div className="dashboard__grid">
        <section className="card dashboard__low-stock">
          <div className="dashboard__card-head">
            <div>
              <h2 className="card__title">Productos por agotarse</h2>
              <p className="card__subtitle">Revisa estos productos antes de tu próxima compra.</p>
            </div>
            <Link to="/inventario" className="link-action">
              Ver inventario →
            </Link>
          </div>

          {loading ? (
            <p className="muted">Cargando…</p>
          ) : lowStock.length === 0 ? (
            <p className="muted">Todo tu inventario está sobre el mínimo. 🎉</p>
          ) : (
            <>
              <p className="dashboard__alert">
                <AlertTriangle size={14} />
                {summary.out_of_stock} {summary.out_of_stock === 1 ? 'producto agotado' : 'productos agotados'} y{' '}
                {belowMin} por debajo del mínimo.
              </p>
              <table className="dashboard__table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Disponible</th>
                    <th>Mínimo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <ProductCell name={p.name} sku={p.sku} icon={<Package size={16} />} />
                      </td>
                      <td>
                        <strong className={p.status === 'agotado' ? 'text-danger' : ''}>{p.stock} un.</strong>
                      </td>
                      <td className="muted">{p.min_stock} un.</td>
                      <td>
                        <Badge tone={STOCK_STATUS[p.status].tone}>{STOCK_STATUS[p.status].label}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>

        <section className="card dashboard__pending">
          <div className="card__header">
            <h2 className="card__title">Pedidos pendientes</h2>
            <p className="card__subtitle">
              {summary.pending_orders} {summary.pending_orders === 1 ? 'pedido necesita' : 'pedidos necesitan'}{' '}
              seguimiento.
            </p>
          </div>
          {!loading && pending.length === 0 && <p className="muted">No tienes pedidos pendientes.</p>}
          <ul className="dashboard__orders">
            {pending.map((o) => (
              <li key={o.id}>
                <div className="dashboard__order-top">
                  <span>
                    <Link to="/pedidos" className="dashboard__order-id">
                      #{o.number}
                    </Link>{' '}
                    <small>{formatTime(o.created_at)}</small>
                  </span>
                  <strong>{formatCurrency(Number(o.total))}</strong>
                </div>
                <p>{o.customer}</p>
                <div className="dashboard__order-bottom">
                  <small>{o.items_count} productos</small>
                  <Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/pedidos" className="dashboard__all-orders link-action">
            Ver todos los pedidos →
          </Link>
        </section>

        <section className="card dashboard__activity">
          <div className="dashboard__card-head">
            <div>
              <h2 className="card__title">Actividad reciente</h2>
              <p className="card__subtitle">Cada movimiento tiene un responsable.</p>
            </div>
            <Link to="/movimientos" className="link-action">
              Ver historial →
            </Link>
          </div>
          {!loading && recent.length === 0 && <p className="muted">Aún no hay movimientos registrados.</p>}
          <ul className="dashboard__activity-list">
            {recent.map((m) => {
              const isEntry = m.type === 'entrada';
              return (
                <li key={m.id}>
                  <span className="dashboard__activity-icon">
                    {isEntry ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                  </span>
                  <div>
                    <strong>
                      {MOVEMENT_TYPE[m.type].label} · {m.product_name}
                    </strong>
                    <small>
                      {m.responsible_name || '—'} · {formatShortDateTime(m.created_at)}
                    </small>
                  </div>
                  <span className={isEntry ? 'text-success' : ''}>
                    {formatSignedQuantity(m.quantity)} {Math.abs(m.quantity) === 1 ? 'unidad' : 'unidades'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card dashboard__sales">
          <div className="dashboard__sales-head">
            <h2>
              <BarChart3 size={18} /> Resumen de ventas
            </h2>
            <span className="dashboard__soon">Próximamente</span>
          </div>
          <p className="muted">
            En una próxima versión podrás consultar tus ventas del día, la semana y el mes.
          </p>
          <div className="dashboard__sales-grid">
            {['Hoy', 'Esta semana', 'Este mes'].map((label) => (
              <div key={label}>
                <small>{label}</small>
                <span>
                  — <Lock size={12} />
                </span>
              </div>
            ))}
          </div>
          <small className="muted">Ampliación R-01 · Esta función aún no está disponible.</small>
        </section>
      </div>

      {creating && (
        <NewMovementModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            load(); // actualiza tarjetas, stock bajo y actividad
          }}
        />
      )}
    </>
  );
}
