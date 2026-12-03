import { useCallback, useEffect, useState } from 'react';
import { Boxes, EyeOff, Package, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable } from '@/components/ui/DataTable';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { ProductCell } from '@/components/ui/ProductCell';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { ExportButton, FilterSelect, SearchInput, Toolbar } from '@/components/ui/Toolbar';
import {
  deleteCategory,
  getCatalogCategories,
  getCatalogProducts,
  getCatalogSummary,
} from '@/services/catalog';
import { formatCurrency } from '@/utils/format';
import { CategoryModal } from './CategoryModal';
import { ProductModal } from './ProductModal';
import '@/components/ui/ListPage.css';
import '../Orders/OrderModals.css';

const PAGE_SIZE = 10;
const EMPTY_SUMMARY = { active: 0, inactive: 0, categories: 0 };
const ACTIVE_PARAM = { activos: 'true', inactivos: 'false', todos: '' };

export function CatalogPage() {
  const [tab, setTab] = useState('productos');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('activos');
  const [page, setPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [productModal, setProductModal] = useState(false); // false = cerrado, { product } = abierto
  const [categoryModal, setCategoryModal] = useState(false); // false = cerrado, { category } = abierto
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, category, status]);

  const loadSummary = useCallback(() => {
    getCatalogSummary().then(setSummary).catch(() => {});
  }, []);

  const loadCategories = useCallback(() => {
    getCatalogCategories().then(setCategories).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCatalogProducts({
        page,
        page_size: PAGE_SIZE,
        q: debouncedQuery,
        category: category !== 'all' ? category : '',
        active: ACTIVE_PARAM[status],
      });
      setRows(data.results);
      setTotal(data.count);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQuery, category, status]);

  useEffect(() => {
    loadSummary();
    loadCategories();
  }, [loadSummary, loadCategories]);

  useEffect(() => {
    if (tab === 'productos') loadProducts();
  }, [tab, loadProducts]);

  const refresh = () => {
    if (tab === 'productos') loadProducts();
    loadSummary();
    loadCategories();
  };

  const handleDeleteCategory = async () => {
    await deleteCategory(categoryToDelete.id);
    setCategoryToDelete(null);
    setError(null);
    refresh();
  };

  const productColumns = [
    {
      key: 'name',
      header: 'Producto',
      render: (p) => <ProductCell name={p.name} sku={p.sku} icon={<Package size={16} />} />,
    },
    { key: 'category', header: 'Categoría', render: (p) => <span className="muted">{p.category}</span> },
    { key: 'price', header: 'Precio de venta', render: (p) => <strong>{formatCurrency(Number(p.price))}</strong> },
    {
      key: 'stock',
      header: 'Disponible',
      render: (p) => <span className={p.stock === 0 ? 'text-danger' : ''}>{p.stock} un.</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      render: (p) => (
        <Badge tone={p.is_active ? 'success' : 'neutral'}>{p.is_active ? 'Activo' : 'Inactivo'}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Acciones',
      render: (p) => (
        <button type="button" className="link-action" onClick={() => setProductModal({ product: p })}>
          Editar
        </button>
      ),
    },
  ];

  const categoryColumns = [
    { key: 'name', header: 'Categoría', render: (c) => <strong>{c.name}</strong> },
    { key: 'count', header: 'Productos', render: (c) => <span className="muted">{c.products_count} productos</span> },
    {
      key: 'actions',
      header: 'Acciones',
      render: (c) => (
        <>
          <button type="button" className="link-action" onClick={() => setCategoryModal({ category: c })}>
            Editar
          </button>{' '}
          <button type="button" className="link-action" onClick={() => setCategoryToDelete(c)}>
            Eliminar
          </button>
        </>
      ),
    },
  ];

  const inProducts = tab === 'productos';

  return (
    <>
      <PageHeader
        title="Catálogo"
        subtitle="Administra los productos, categorías y precios de tu negocio."
        action={
          <Button
            size="lg"
            icon={<Plus size={16} />}
            onClick={() => (inProducts ? setProductModal({ product: null }) : setCategoryModal({ category: null }))}
          >
            {inProducts ? 'Nuevo producto' : 'Nueva categoría'}
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Resumen">
        <StatCard
          label="Productos activos"
          value={summary.active}
          hint="En tu catálogo"
          icon={<Package size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Categorías"
          value={summary.categories}
          hint="Para organizarte"
          icon={<Boxes size={16} />}
          iconTone="primary"
        />
        <StatCard
          label="Productos inactivos"
          value={summary.inactive}
          hint="Ocultos de inventario y pedidos"
          icon={<EyeOff size={16} />}
          iconTone="primary"
        />
      </section>

      <section className="card list-card">
        <Tabs
          active={tab}
          onChange={setTab}
          items={[
            { id: 'productos', label: 'Todos los productos', count: summary.active + summary.inactive },
            { id: 'categorias', label: 'Categorías', count: summary.categories },
          ]}
        />

        {error && <p className="text-danger">{error}</p>}

        {inProducts ? (
          <>
            <Toolbar>
              <SearchInput value={query} onChange={setQuery} placeholder="Buscar por nombre o código…" />
              <FilterSelect
                label="Categoría"
                value={category}
                onChange={setCategory}
                options={[
                  { value: 'all', label: 'Todas las categorías' },
                  ...categories.map((c) => ({ value: c.name, label: c.name })),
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
              columns={productColumns}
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
          </>
        ) : (
          <DataTable
            columns={categoryColumns}
            rows={categories}
            getRowKey={(c) => c.id}
            emptyMessage="Aún no tienes categorías. Crea la primera con «Nueva categoría»."
          />
        )}
      </section>

      {productModal && (
        <ProductModal
          product={productModal.product}
          categories={categories}
          onClose={() => setProductModal(false)}
          onSaved={() => {
            setProductModal(false);
            refresh();
          }}
        />
      )}

      {categoryModal && (
        <CategoryModal
          category={categoryModal.category}
          onClose={() => setCategoryModal(false)}
          onSaved={() => {
            setCategoryModal(false);
            refresh();
          }}
        />
      )}

      {categoryToDelete && (
        <ConfirmModal
          title="Eliminar categoría"
          message={`¿Quieres eliminar la categoría "${categoryToDelete.name}"?`}
          confirmLabel="Eliminar"
          danger
          onClose={() => setCategoryToDelete(null)}
          onConfirm={handleDeleteCategory}
        />
      )}
    </>
  );
}
