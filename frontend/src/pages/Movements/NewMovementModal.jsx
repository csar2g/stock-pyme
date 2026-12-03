import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { getProducts } from '@/services/inventory';
import { createMovement } from '@/services/movements';
import '../Orders/OrderModals.css';
import './MovementModals.css';

const TYPES = [
  { value: 'entrada', label: 'Entrada', hint: 'Suma al stock' },
  { value: 'salida', label: 'Salida', hint: 'Resta del stock' },
  { value: 'ajuste', label: 'Ajuste', hint: 'Corrige el stock' },
];

export function NewMovementModal({ onClose, onCreated }) {
  const [type, setType] = useState('entrada');
  const [product, setProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) return undefined;
    const t = setTimeout(() => {
      getProducts({ q: search.trim(), page_size: 8 })
        .then((d) => setResults(d.results))
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(t);
  }, [search, product]);

  const qty = quantity === '' ? null : Number(quantity);
  let after = null;
  if (product && qty !== null && !Number.isNaN(qty)) {
    if (type === 'entrada') after = product.stock + qty;
    else if (type === 'salida') after = product.stock - qty;
    else after = qty;
  }

  const handleSubmit = async () => {
    if (!product) return setError('Selecciona un producto.');
    if (qty === null || Number.isNaN(qty) || qty < 0) return setError('Escribe una cantidad válida.');
    if (type !== 'ajuste' && qty < 1) return setError('La cantidad debe ser mayor a 0.');
    if (type === 'salida' && qty > product.stock)
      return setError(`Solo hay ${product.stock} unidades disponibles.`);

    setSaving(true);
    setError('');
    try {
      const movement = await createMovement({ product: product.id, type, quantity: qty, notes });
      onCreated(movement);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Registrar movimiento"
      subtitle="Registra una entrada, salida o ajuste de inventario."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Guardando…' : 'Registrar'}
          </Button>
        </>
      }
    >
      <div className="type-options" role="radiogroup" aria-label="Tipo de movimiento">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            role="radio"
            aria-checked={type === t.value}
            className={`type-option ${type === t.value ? 'active' : ''}`}
            onClick={() => setType(t.value)}
          >
            {t.label}
            <small>{t.hint}</small>
          </button>
        ))}
      </div>

      {product ? (
        <div className="selected-product">
          <div>
            <strong>{product.name}</strong>
            <div className="muted">
              {product.sku} · Stock actual: {product.stock} un.
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={() => setProduct(null)}>
            Cambiar
          </button>
        </div>
      ) : (
        <>
          <div className="field">
            <label htmlFor="mov-search">Producto</label>
            <input
              id="mov-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre o código…"
              autoFocus
            />
          </div>
          <div className="picker-results">
            {results.length === 0 && <p className="picker-empty">No hay productos con esa búsqueda.</p>}
            {results.map((p) => (
              <button key={p.id} type="button" className="picker-row" onClick={() => setProduct(p)}>
                <span>
                  {p.name} <span className="muted">· {p.sku}</span>
                </span>
                <span className="muted">{p.stock} un.</span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="field">
        <label htmlFor="mov-qty">{type === 'ajuste' ? 'Stock real contado' : 'Cantidad'}</label>
        <input
          id="mov-qty"
          type="number"
          min={type === 'ajuste' ? 0 : 1}
          max={type === 'salida' && product ? product.stock : undefined}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder={type === 'ajuste' ? 'Unidades que hay realmente' : 'Unidades'}
        />
      </div>

      {after !== null && (
        <div className="stock-preview">
          <span>Stock resultante</span>
          <strong className={after < 0 ? 'text-danger' : ''}>{after} un.</strong>
        </div>
      )}

      <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="mov-notes">Motivo o notas (opcional)</label>
        <textarea id="mov-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}
