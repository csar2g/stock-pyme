import { useMemo, useState } from 'react';
import { Boxes, Package, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { ProductCell } from '@/components/ui/ProductCell';
import { Tabs } from '@/components/ui/Tabs';
import { ExportButton, FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { StatCard } from '@/components/ui/StatCard';
import { categories, products, summary } from '@/data/mock';
import { usePagination } from '@/hooks/usePagination';
import { formatCurrency } from '@/utils/format';
import '@/components/ui/ListPage.css';
export function CatalogPage() {
  const [tab, setTab] = useState('productos');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('activos');
  const { page, goTo } = usePagination(summary.catalog.pages);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (status === 'todos' || (status === 'activos') === p.active) &&
        (category === 'all' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
    );
  }, [query, category, status]);
  const columns = [
    {
      key: 'name',
      header: 'Producto',
      render: (p) => <ProductCell name={p.name} sku={p.sku} icon={<Package size={16} />} />,
    },
    { key: 'category', header: 'Categoría', render: (p) => <span className="muted">{p.category}</span> },
    { key: 'price', header: 'Precio de venta', render: (p) => <strong>{formatCurrency(p.price)}</strong> },
    {
      key: 'stock',
      header: 'Disponible',
      render: (p) => <span className={p.stock === 0 ? 'text-danger' : ''}>{p.stock} un.</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (p) => (
        <Badge tone={p.active ? 'success' : 'neutral'}>{p.active ? 'Activo' : 'Inactivo'}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: () => (
        <button type="button" className="link-action">
          Editar
        </button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        title="Catálogo"
        subtitle="Administra los productos, categorías y precios de tu negocio."
        action={
          <Button size="lg" icon={<Plus size={16} />}>
            Nuevo producto
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Productos activos"
          value={summary.catalog.products}
          hint="En tu catálogo"
          icon={<Package size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Categorías"
          value={summary.catalog.categories}
          hint="Para organizarte"
          icon={<Boxes size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Visibilidad"
          value={summary.catalog.published}
          hint="Productos publicados"
          icon={<Package size={16} />}
          iconTone="primary"
        />
      </section>

      <section className="card list-card">
        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'productos', label: 'Todos los productos', count: summary.catalog.products },
            { id: 'categorias', label: 'Categorías', count: summary.catalog.categories },
          ]}
        />

        {tab === 'productos' ? (
          <>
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
                  { value: 'activos', label: 'Estado: activos' },
                  { value: 'inactivos', label: 'Estado: inactivos' },
                  { value: 'todos', label: 'Estado: todos' },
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
              totalPages={summary.catalog.pages}
              pageSize={summary.pageSize}
              totalItems={summary.catalog.products}
              itemLabel="productos"
              onChange={goTo}
            />
          </>
        ) : (
          <ul className="list-card__plain">
            {categories.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
