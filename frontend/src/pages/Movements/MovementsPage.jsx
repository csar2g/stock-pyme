import { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, Boxes, Package, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { ProductCell } from '@/components/ui/ProductCell';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { ExportButton, FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { getMovements, getMovementsSummary, getResponsibles } from '@/services/movements';
import { formatShortDateTime, formatSignedQuantity } from '@/utils/format';
import { MOVEMENT_TYPE } from '@/utils/labels';
import { MovementDetailModal } from './MovementDetailModal';
import { NewMovementModal } from './NewMovementModal';
import '@/components/ui/ListPage.css';
import '../Orders/OrderModals.css';

const PAGE_SIZE = 10;
const EMPTY_SUMMARY = {
  total: 0, entries: 0, exits: 0, adjustments: 0,
  today_entries: 0, today_exits: 0, today_adjustments: 0,
};

export function MovementsPage() {
  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [date, setDate] = useState('');
  const [responsible, setResponsible] = useState('all');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [responsibles, setResponsibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selected, setSelected] = useState(null); // modal "Ver detalle"
  const [creating, setCreating] = useState(false); // modal "Registrar movimiento"

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [tab, debouncedQuery, date, responsible]);

  const loadSummary = useCallback(() => {
    getMovementsSummary().then(setSummary).catch(() => {});
  }, []);

  const loadMovements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMovements({
        page,
        page_size: PAGE_SIZE,
        q: debouncedQuery,
        date,
        type: tab !== 'todos' ? tab : '',
        responsible: responsible !== 'all' ? responsible : '',
      });
      setRows(data.results);
      setTotal(data.count);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQuery, date, tab, responsible]);

  useEffect(() => {
    getResponsibles().then(setResponsibles).catch(() => {});
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadMovements();
  }, [loadMovements]);

  const refresh = () => {
    loadMovements();
    loadSummary();
  };

  const columns = [
    {
      key: 'product',
      header: 'Producto',
      render: (m) => <ProductCell name={m.product_name} sku={m.sku} icon={<Package size={16} />} />,
    },
    {
      key: 'type',
      header: 'Tipo',
      render: (m) => <Badge tone={MOVEMENT_TYPE[m.type].tone}>{MOVEMENT_TYPE[m.type].label}</Badge>,
    },
    {
      key: 'qty',
      header: 'Cantidad',
      render: (m) => (
        <strong
          className={m.type === 'entrada' ? 'text-success' : m.type === 'ajuste' ? 'text-warning' : 'muted'}
        >
          {formatSignedQuantity(m.quantity)} un.
        </strong>
      ),
    },
    { key: 'who', header: 'Responsable', render: (m) => m.responsible_name || '—' },
    {
      key: 'when',
      header: 'Fecha y hora',
      render: (m) => <span className="muted">{formatShortDateTime(m.created_at, ' · ')}</span>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (m) => (
        <button type="button" className="link-action" onClick={() => setSelected(m)}>
          Ver detalle
        </button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Movimientos"
        subtitle="Revisa las entradas, salidas y ajustes de tu inventario."
        action={
          <Button size="lg" icon={<Plus size={16} />} onClick={() => setCreating(true)}>
            Registrar movimiento
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Entradas de hoy"
          value={summary.today_entries}
          hint="Registros"
          icon={<ArrowLeftRight size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Salidas de hoy"
          value={summary.today_exits}
          hint="Registros"
          icon={<ArrowLeftRight size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Ajustes de hoy"
          value={summary.today_adjustments}
          hint="Registros"
          icon={<Boxes size={16} />}
          iconTone="primary"
        />
      </section>

      <section className="card list-card">
        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'todos', label: 'Todos', count: summary.total },
            { id: 'entrada', label: 'Entradas', count: summary.entries },
            { id: 'salida', label: 'Salidas', count: summary.exits },
            { id: 'ajuste', label: 'Ajustes', count: summary.adjustments },
          ]}
        />
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar por producto o código…" />
          <input
            type="date"
            className="filter-date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Filtrar por fecha"
          />
          <FilterSelect
            label="Responsable"
            value={responsible}
            onChange={setResponsible}
            options={[
              { value: 'all', label: 'Responsable: todos' },
              ...responsibles.map((u) => ({ value: String(u.id), label: u.name })),
            ]}
          />
          <ExportButton />
        </Toolbar>

        {error && <p className="text-danger">No se pudieron cargar los movimientos: {error}</p>}

        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(m) => m.id}
          loading={loading}
          emptyMessage="No encontramos movimientos con esos filtros."
        />
        <Pagination
          page={page}
          totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
          pageSize={PAGE_SIZE}
          totalItems={total}
          itemLabel="movimientos"
          onChange={setPage}
        />
      </section>

      {selected && <MovementDetailModal movement={selected} onClose={() => setSelected(null)} />}

      {creating && (
        <NewMovementModal
          onClose={() => setCreating(false)}
          onCreated={(movement) => {
            setCreating(false);
            refresh();
            setSelected(movement); // abre el detalle del movimiento recién creado
          }}
        />
      )}
    </>
  );
}
