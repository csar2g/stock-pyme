import { useMemo, useState } from 'react';
import { AlertTriangle, Boxes, Package, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { ProductCell } from '@/components/ui/ProductCell';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { ExportButton, FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { categories, products, summary } from '@/data/mock';
import { usePagination } from '@/hooks/usePagination';
import { getStockStatus } from '@/utils/format';
import { STOCK_STATUS } from '@/utils/labels';
import '@/components/ui/ListPage.css';
export function InventoryPage() {
  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const { page, goTo } = usePagination(summary.inventory.pages);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .map((p) => ({ ...p, status: getStockStatus(p.stock, p.minStock) }))
      .filter(
        (p) =>
          (tab === 'todos' || p.status === tab) &&
          (status === 'all' || p.status === status) &&
          (category === 'all' || p.category === category) &&
          (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
      );
  }, [tab, query, category, status]);
  const columns = [
    {
      key: 'name',
      header: 'Producto',
      render: (p) => <ProductCell name={p.name} sku={p.sku} icon={<Package size={16} />} />,
    },
    {
      key: 'stock',
      header: 'Disponible',
      render: (p) => <span className={p.stock === 0 ? 'text-danger' : ''}>{p.stock} un.</span>,
    },
    { key: 'min', header: 'Stock mínimo', render: (p) => `${p.minStock} un.` },
    { key: 'location', header: 'Ubicación', render: (p) => <span className="muted">{p.location}</span> },
    {
      key: 'status',
      header: 'Estado',
      render: (p) => <Badge tone={STOCK_STATUS[p.status].tone}>{STOCK_STATUS[p.status].label}</Badge>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: () => (
        <button type="button" className="link-action">
          Ajustar
        </button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        title="Inventario"
        subtitle="Consulta tus existencias y anticipa lo que necesitas reponer."
        action={
          <Button size="lg" icon={<Plus size={16} />}>
            Registrar movimiento
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Productos en inventario"
          value={summary.inventory.products}
          hint="Productos activos"
          icon={<Boxes size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Productos por agotarse"
          value={summary.inventory.lowStock + summary.inventory.outOfStock}
          hint={`${summary.inventory.outOfStock} sin existencias`}
          hintTone="warning"
          icon={<AlertTriangle size={16} />}
          iconTone="warning"
        />
        <StatCard
          label="Stock saludable"
          value={summary.inventory.healthy}
          hint="Sobre el mínimo"
          icon={<Package size={16} />}
          iconTone="primary"
        />
      </section>

      <section className="card list-card">
        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'todos', label: 'Todos los productos', count: summary.inventory.products },
            { id: 'bajo', label: 'Stock bajo', count: summary.inventory.lowStock },
            { id: 'agotado', label: 'Agotados', count: summary.inventory.outOfStock },
          ]}
        />
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar por nombre o código…" />
          <FilterSelect
            label="Categoría"
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: 'Todas las categorías' },
              ...categories.map((c) => ({ value: c, label: c })),
            ]}
          />
          <FilterSelect
            label="Estado"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'Todos los estados' },
              { value: 'disponible', label: 'Disponible' },
              { value: 'bajo', label: 'Stock bajo' },
              { value: 'agotado', label: 'Agotado' },
            ]}
          />
          <ExportButton />
        </Toolbar>
        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(p) => p.id}
          emptyMessage="No encontramos productos con esos filtros."
        />
        <Pagination
          page={page}
          totalPages={summary.inventory.pages}
          pageSize={summary.pageSize}
          totalItems={summary.inventory.products}
          itemLabel="productos"
          onChange={goTo}
        />
      </section>
    </>
  );
}
