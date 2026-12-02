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
import { ProductIcon } from '@/components/ui/ProductIcon';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/context/AuthContext';
import { business, findProduct, movements, orders, products, summary } from '@/data/mock';
import {
  formatCurrency,
  formatShortDateTime,
  formatSignedQuantity,
  formatTime,
  getStockStatus,
} from '@/utils/format';
import { MOVEMENT_TYPE, ORDER_STATUS, STOCK_STATUS } from '@/utils/labels';
import './DashboardPage.css';
export function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name.split(' ')[0] ?? '';
  const lowStock = products
    .map((p) => ({ ...p, status: getStockStatus(p.stock, p.minStock) }))
    .filter((p) => p.status !== 'disponible')
    .sort((a, b) => a.stock - b.stock);
  const outOfStock = lowStock.filter((p) => p.status === 'agotado').length;
  const pending = orders.filter((o) => o.status !== 'entregado');
  const recent = movements.slice(0, 3);
  return (
    <>
      <PageHeader
        title={`Buen día, ${firstName}`}
        subtitle={`Esto es lo que necesita tu atención en ${business.shortName}.`}
        action={
          <Button size="lg" icon={<Plus size={16} />}>
            Registrar movimiento
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Productos en catálogo"
          value={summary.catalog.products}
          hint="Productos activos"
          icon={<Package size={16} />}
        />
        <StatCard
          label="Productos por agotarse"
          value={lowStock.length}
          icon={<AlertTriangle size={16} />}
          iconTone="warning"
          hint={`${outOfStock} sin existencias`}
          hintTone="warning"
        />
        <StatCard
          label="Pedidos pendientes"
          value={pending.length}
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
          <p className="dashboard__alert">
            <AlertTriangle size={14} />
            {outOfStock} producto agotado y {lowStock.length - outOfStock} por debajo del mínimo.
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
                    <ProductCell name={p.name} sku={p.sku} icon={<ProductIcon name={p.icon} />} />
                  </td>
                  <td>
                    <strong className={p.status === 'agotado' ? 'text-danger' : ''}>{p.stock} un.</strong>
                  </td>
                  <td className="muted">{p.minStock} un.</td>
                  <td>
                    <Badge tone={STOCK_STATUS[p.status].tone}>{STOCK_STATUS[p.status].label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card dashboard__pending">
          <div className="card__header">
            <h2 className="card__title">Pedidos pendientes</h2>
            <p className="card__subtitle">{pending.length} pedidos necesitan seguimiento.</p>
          </div>
          <ul className="dashboard__orders">
            {pending.map((o) => (
              <li key={o.id}>
                <div className="dashboard__order-top">
                  <span>
                    <Link to="/pedidos" className="dashboard__order-id">
                      #{o.number}
                    </Link>{' '}
                    <small>{formatTime(o.createdAt)}</small>
                  </span>
                  <strong>{formatCurrency(o.total)}</strong>
                </div>
                <p>{o.customer}</p>
                <div className="dashboard__order-bottom">
                  <small>{o.itemsCount} productos</small>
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
          <ul className="dashboard__activity-list">
            {recent.map((m) => {
              const product = findProduct(m.productSku);
              const isEntry = m.type === 'entrada';
              return (
                <li key={m.id}>
                  <span className="dashboard__activity-icon">
                    {isEntry ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                  </span>
                  <div>
                    <strong>
                      {MOVEMENT_TYPE[m.type].label} · {product?.name}
                    </strong>
                    <small>
                      {m.responsible} · {formatShortDateTime(m.createdAt)}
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
    </>
  );
}
