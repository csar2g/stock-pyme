import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { ExportButton, FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { orders, summary } from '@/data/mock';
import { usePagination } from '@/hooks/usePagination';
import { formatCurrency, formatShortDate, formatTime } from '@/utils/format';
import { ORDER_STATUS } from '@/utils/labels';
import '@/components/ui/ListPage.css';
export function OrdersPage() {
  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('all');
  const [status, setStatus] = useState('all');
  const { page, goTo } = usePagination(summary.orders.pages);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (tab === 'todos' || (tab === 'entregados') === (o.status === 'entregado')) &&
        (status === 'all' || o.status === status) &&
        (date === 'all' || o.createdAt.startsWith(date)) &&
        (!q || String(o.number).includes(q.replace('#', '')) || o.customer.toLowerCase().includes(q)),
    );
  }, [tab, query, date, status]);
  const columns = [
    {
      key: 'number',
      header: 'Pedido',
      render: (o) => (
        <>
          <a href={`#pedido-${o.number}`} className="cell-link">
            #{o.number}
          </a>
          <span className="cell-sub">
            {o.itemsCount} productos · {formatTime(o.createdAt)}
          </span>
        </>
      ),
    },
    { key: 'customer', header: 'Cliente', render: (o) => o.customer },
    { key: 'total', header: 'Total', render: (o) => <strong>{formatCurrency(o.total)}</strong> },
    {
      key: 'date',
      header: 'Fecha de creación',
      render: (o) => <span className="muted">{formatShortDate(o.createdAt)}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (o) => <Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: () => (
        <button type="button" className="link-action">
          Ver pedido
        </button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        title="Pedidos"
        subtitle="Organiza tus pedidos y da seguimiento a cada entrega."
        action={
          <Button size="lg" icon={<Plus size={16} />}>
            Nuevo pedido
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Pedidos registrados"
          value={summary.orders.total}
          hint="En total"
          icon={<ShoppingBag size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Pedidos pendientes"
          value={summary.orders.pending}
          hint="Por atender"
          icon={<ShoppingBag size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Pedidos entregados"
          value={summary.orders.delivered}
          hint="Completados"
          icon={<CheckCircle2 size={16} />}
          iconTone="primary"
        />
      </section>

      <section className="card list-card">
        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'todos', label: 'Todos los pedidos', count: summary.orders.total },
            { id: 'pendientes', label: 'Pendientes', count: summary.orders.pending },
            { id: 'entregados', label: 'Entregados', count: summary.orders.delivered },
          ]}
        />
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar por pedido o cliente…" />
          <FilterSelect
            label="Fecha"
            value={date}
            onChange={setDate}
            options={[
              { value: 'all', label: 'Todas las fechas' },
              { value: '2026-11-07', label: '7 nov 2026' },
              { value: '2026-11-06', label: '6 nov 2026' },
            ]}
          />
          <FilterSelect
            label="Estado"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'Todos los estados' },
              ...Object.entries(ORDER_STATUS).map(([value, s]) => ({ value, label: s.label })),
            ]}
          />
          <ExportButton />
        </Toolbar>
        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(o) => o.id}
          emptyMessage="No encontramos pedidos con esos filtros."
        />
        <Pagination
          page={page}
          totalPages={summary.orders.pages}
          pageSize={summary.pageSize}
          totalItems={summary.orders.total}
          itemLabel="pedidos"
          onChange={goTo}
        />
      </section>
    </>
  );
}
