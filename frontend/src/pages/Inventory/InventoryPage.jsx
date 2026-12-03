import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Boxes, Package, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { ProductCell } from '@/components/ui/ProductCell';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import { STOCK_STATUS } from '@/utils/labels';
import { getCategories, getProducts, getSummary } from '@/services/inventory';
import { NewMovementModal } from '@/pages/Movements/NewMovementModal';
import { StockAdjustmentModal } from './StockAdjustmentModal';
import '@/components/ui/ListPage.css';

const PAGE_SIZE = 10;
const EMPTY_SUMMARY = { products: 0, low_stock: 0, out_of_stock: 0, healthy: 0 };

export function InventoryPage() {
  const [tab, setTab] = useState('todos');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [categories, setCategories] = useState([]);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creatingMovement, setCreatingMovement] = useState(false);
  const [adjustingProduct, setAdjustingProduct] = useState(null);

  // Debounce de la búsqueda
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  // Al cambiar filtros vuelve a la página 1
  useEffect(() => {
    setPage(1);
  }, [tab, debouncedQuery, category, status]);

  const loadSummary = useCallback(() => {
    getSummary().then(setSummary).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts({
        page,
        page_size: PAGE_SIZE,
        q: debouncedQuery,
        category,
        status: tab !== 'todos' ? tab : status, // la pestaña tiene prioridad
      });
      setRows(data.results);
      setTotal(data.count);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQuery, category, tab, status]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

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
    { key: 'min', header: 'Stock mínimo', render: (p) => `${p.min_stock} un.` },
    { key: 'location', header: 'Ubicación', render: (p) => <span className="muted">{p.location}</span> },
    {
      key: 'status',
      header: 'Estado',
      render: (p) => <Badge tone={STOCK_STATUS[p.status].tone}>{STOCK_STATUS[p.status].label}</Badge>,
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (p) => (
      <button type="button" className="link-action" onClick={() => setAdjustingProduct(p)}>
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
          <Button size="lg" icon={<Plus size={16} />} onClick={() => setCreatingMovement(true)}>
            Registrar movimiento
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Productos en inventario"
          value={summary.products}
          hint="Productos activos"
          icon={<Boxes size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Productos por agotarse"
          value={summary.low_stock + summary.out_of_stock}
          hint={`${summary.out_of_stock} sin existencias`}
          hintTone="warning"
          icon={<AlertTriangle size={16} />}
          iconTone="warning"
        />
        <StatCard
          label="Stock saludable"
          value={summary.healthy}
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
            { id: 'todos', label: 'Todos los productos', count: summary.products },
            { id: 'bajo', label: 'Stock bajo', count: summary.low_stock },
            { id: 'agotado', label: 'Agotados', count: summary.out_of_stock },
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
        </Toolbar>

        {error && <p className="text-danger">No se pudo cargar el inventario: {error}</p>}

        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(p) => p.id}
          loading={loading}
          emptyMessage="No encontramos productos con esos filtros."
        />
        <Pagination
          page={page}
          totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))}
          pageSize={PAGE_SIZE}
          totalItems={total}
          itemLabel="productos"
          onChange={setPage}
        />
      </section>

      {creatingMovement && (
        <NewMovementModal
          onClose={() => setCreatingMovement(false)}
          onCreated={() => {
            setCreatingMovement(false);
            loadProducts();
            loadSummary();
          }}
        />
      )}

      {adjustingProduct && (
        <StockAdjustmentModal
          product={adjustingProduct}
          onClose={() => setAdjustingProduct(null)}
          onUpdated={() => {
            setAdjustingProduct(null);
            loadProducts();
            loadSummary();
          }}
        />
      )}
    </>
  );
}
