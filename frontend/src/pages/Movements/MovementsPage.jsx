import { useMemo, useState } from 'react';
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
import { findProduct, movements, summary, users } from '@/data/mock';
import { usePagination } from '@/hooks/usePagination';
import { formatShortDateTime, formatSignedQuantity } from '@/utils/format';
import { MOVEMENT_TYPE } from '@/utils/labels';
import '@/components/ui/ListPage.css';
export function MovementsPage() {
  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('2026-11-07');
  const [responsible, setResponsible] = useState('all');
  const { page, goTo } = usePagination(summary.movements.pages);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movements.filter((m) => {
      const p = findProduct(m.productSku);
      return (
        (tab === 'todos' || m.type === tab) &&
        (responsible === 'all' || m.responsible === responsible) &&
        (date === 'all' || m.createdAt.startsWith(date)) &&
        (!q || p?.name.toLowerCase().includes(q) || m.productSku.toLowerCase().includes(q))
      );
    });
  }, [tab, query, date, responsible]);
  const columns = [
    {
      key: 'product',
      header: 'Producto',
      render: (m) => {
        const p = findProduct(m.productSku);
        return <ProductCell name={p?.name ?? m.productSku} sku={m.productSku} icon={<Package size={16} />} />;
      },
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
    { key: 'who', header: 'Responsable', render: (m) => m.responsible },
    {
      key: 'when',
      header: 'Fecha y hora',
      render: (m) => <span className="muted">{formatShortDateTime(m.createdAt, ' · ')}</span>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: () => (
        <button type="button" className="link-action">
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
          <Button size="lg" icon={<Plus size={16} />}>
            Registrar movimiento
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Entradas de hoy"
          value={summary.movements.entries}
          hint="Registros"
          icon={<ArrowLeftRight size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Salidas de hoy"
          value={summary.movements.exits}
          hint="Registros"
          icon={<ArrowLeftRight size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Ajustes de hoy"
          value={summary.movements.adjustments}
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
            { id: 'todos', label: 'Todos', count: summary.movements.total },
            { id: 'entrada', label: 'Entradas', count: summary.movements.entries },
            { id: 'salida', label: 'Salidas', count: summary.movements.exits },
            { id: 'ajuste', label: 'Ajustes', count: summary.movements.adjustments },
          ]}
        />
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar por producto o código…" />
          <FilterSelect
            label="Fecha"
            value={date}
            onChange={setDate}
            options={[
              { value: '2026-11-07', label: 'Hoy, 7 nov 2026' },
              { value: 'all', label: 'Todas las fechas' },
            ]}
          />
          <FilterSelect
            label="Responsable"
            value={responsible}
            onChange={setResponsible}
            options={[
              { value: 'all', label: 'Responsable: todos' },
              ...users.map((u) => ({ value: u.name, label: u.name })),
            ]}
          />
          <ExportButton />
        </Toolbar>
        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(m) => m.id}
          emptyMessage="No encontramos movimientos con esos filtros."
        />
        <Pagination
          page={page}
          totalPages={summary.movements.pages}
          pageSize={summary.pageSize}
          totalItems={summary.movements.total}
          itemLabel="movimientos"
          onChange={goTo}
        />
      </section>
    </>
  );
}
