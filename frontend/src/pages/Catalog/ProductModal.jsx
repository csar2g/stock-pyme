import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { createCatalogProduct, updateCatalogProduct } from '@/services/catalog';
import { errorMessage } from '@/utils/errors';
import '../Orders/OrderModals.css';
import './CatalogModals.css';

export function ProductModal({ product, categories, onClose, onSaved }) {
  const editing = Boolean(product);
  const [form, setForm] = useState({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    category: product?.category ?? '',
    price: product?.price ?? '',
    min_stock: product?.min_stock ?? 0,
    location: product?.location ?? '',
    initial_stock: 0,
    is_active: product?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async () => {
    if (!form.name.trim()) return setError('Escribe el nombre del producto.');
    if (!form.sku.trim()) return setError('Escribe el código (SKU).');
    if (!form.category.trim()) return setError('Escribe o selecciona una categoría.');
    if (form.price === '' || Number(form.price) < 0) return setError('Escribe un precio válido.');

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      min_stock: Number(form.min_stock) || 0,
      location: form.location.trim(),
      is_active: form.is_active,
    };
    if (!editing) payload.initial_stock = Number(form.initial_stock) || 0;

    setSaving(true);
    setError('');
    try {
      const saved = editing
        ? await updateCatalogProduct(product.id, payload)
        : await createCatalogProduct(payload);
      onSaved(saved);
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editing ? 'Editar producto' : 'Nuevo producto'}
      subtitle={editing ? product.sku : 'Agrega un producto a tu catálogo.'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear producto'}
          </Button>
        </>
      }
    >
      <div className="field">
        <label htmlFor="p-name">Nombre</label>
        <input id="p-name" value={form.name} onChange={set('name')} autoFocus />
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="p-sku">Código (SKU)</label>
          <input id="p-sku" value={form.sku} onChange={set('sku')} />
        </div>
        <div className="field">
          <label htmlFor="p-category">Categoría</label>
          <input id="p-category" list="category-options" value={form.category} onChange={set('category')} />
          <datalist id="category-options">
            {categories.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
        </div>
        <div className="field">
          <label htmlFor="p-price">Precio de venta</label>
          <input id="p-price" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} />
        </div>
        <div className="field">
          <label htmlFor="p-min">Stock mínimo</label>
          <input id="p-min" type="number" min="0" value={form.min_stock} onChange={set('min_stock')} />
        </div>
        <div className="field">
          <label htmlFor="p-location">Ubicación</label>
          <input id="p-location" value={form.location} onChange={set('location')} />
        </div>
        {editing ? (
          <div className="field">
            <label>Stock actual</label>
            <strong>{product.stock} un.</strong>
            <p className="field-hint">Para cambiarlo, registra un movimiento.</p>
          </div>
        ) : (
          <div className="field">
            <label htmlFor="p-initial">Stock inicial</label>
            <input id="p-initial" type="number" min="0" value={form.initial_stock} onChange={set('initial_stock')} />
            <p className="field-hint">Se registra como una entrada.</p>
          </div>
        )}
      </div>

      <label className="check-row">
        <input type="checkbox" checked={form.is_active} onChange={set('is_active')} />
        Producto activo (visible en inventario y pedidos)
      </label>

      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}
