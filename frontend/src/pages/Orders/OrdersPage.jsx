import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { ExportButton, FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { getOrders, getOrdersSummary } from '@/services/orders';
import { formatCurrency, formatShortDate, formatTime } from '@/utils/format';
import { ORDER_STATUS } from '@/utils/labels';
import { NewOrderModal } from './NewOrderModal';
import { OrderDetailModal } from './OrderDetailModal';
import '@/components/ui/ListPage.css';
import './OrderModals.css';

const PAGE_SIZE = 10;
const EMPTY_SUMMARY = { total: 0, pending: 0, delivered: 0 };
const TAB_STATUS = { todos: '', pendientes: 'pendientes', entregados: 'entregado' };

export function OrdersPage() {
  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedId, setSelectedId] = useState(null); // modal "Ver pedido"
  const [creating, setCreating] = useState(false); // modal "Nuevo pedido"

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [tab, debouncedQuery, date, status]);

  const loadSummary = useCallback(() => {
    getOrdersSummary().then(setSummary).catch(() => {});
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOrders({
        page,
        page_size: PAGE_SIZE,
        q: debouncedQuery,
        date,
        status: TAB_STATUS[tab] || (status !== 'all' ? status : ''),
      });
      setRows(data.results);
      setTotal(data.count);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQuery, date, tab, status]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const refresh = () => {
    loadOrders();
    loadSummary();
  };

  const columns = [
    {
      key: 'number',
      header: 'Pedido',
      render: (o) => (
        <>
          <button type="button" className="cell-link" onClick={() => setSelectedId(o.id)}>
            #{o.number}
          </button>
          <span className="cell-sub">
            {o.items_count} productos · {formatTime(o.created_at)}
          </span>
        </>
      ),
    },
    { key: 'customer', header: 'Cliente', render: (o) => o.customer },
    { key: 'total', header: 'Total', render: (o) => <strong>{formatCurrency(Number(o.total))}</strong> },
    {
      key: 'date',
      header: 'Fecha de creación',
      render: (o) => <span className="muted">{formatShortDate(o.created_at)}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (o) => <Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (o) => (
        <button type="button" className="link-action" onClick={() => setSelectedId(o.id)}>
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
          <Button size="lg" icon={<Plus size={16} />} onClick={() => setCreating(true)}>
            Nuevo pedido
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Pedidos registrados"
          value={summary.total}
          hint="En total"
          icon={<ShoppingBag size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Pedidos pendientes"
          value={summary.pending}
          hint="Por atender"
          icon={<ShoppingBag size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Pedidos entregados"
          value={summary.delivered}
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
            { id: 'todos', label: 'Todos los pedidos', count: summary.total },
            { id: 'pendientes', label: 'Pendientes', count: summary.pending },
            { id: 'entregados', label: 'Entregados', count: summary.delivered },
          ]}
        />
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar por pedido o cliente…" />
          <input
            type="date"
            className="filter-date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Filtrar por fecha"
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

        {error && <p className="text-danger">No se pudieron cargar los pedidos: {error}</p>}

        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(o) => o.id}
          loading={loading}
          emptyMessage="No encontramos pedidos con esos filtros."
        />
        <Pagination
          page={page}
          totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
          pageSize={PAGE_SIZE}
          totalItems={total}
          itemLabel="pedidos"
          onChange={setPage}
        />
      </section>

      {selectedId && (
        <OrderDetailModal orderId={selectedId} onClose={() => setSelectedId(null)} onChanged={refresh} />
      )}

      {creating && (
        <NewOrderModal
          onClose={() => setCreating(false)}
          onCreated={(order) => {
            setCreating(false);
            refresh();
            setSelectedId(order.id); // abre el detalle del pedido recién creado
          }}
        />
      )}
    </>
  );
}
