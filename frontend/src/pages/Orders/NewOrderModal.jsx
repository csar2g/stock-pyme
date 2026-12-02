import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { getProducts } from '@/services/inventory';
import { createOrder } from '@/services/orders';
import { formatCurrency } from '@/utils/format';
import './OrderModals.css';

export function NewOrderModal({ onClose, onCreated }) {
  const [customer, setCustomer] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [items, setItems] = useState([]); // [{ product, quantity }]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Búsqueda de productos con debounce
  useEffect(() => {
    const t = setTimeout(() => {
      getProducts({ q: search.trim(), page_size: 8 })
        .then((d) => setResults(d.results.filter((p) => p.stock > 0)))
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const addProduct = (product) => {
    setItems((prev) => {
      const found = prev.find((i) => i.product.id === product.id);
      if (!found) return [...prev, { product, quantity: 1 }];
      return prev.map((i) =>
        i.product.id === product.id
          ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) }
          : i,
      );
    });
  };

  const setQty = (id, value) =>
    setItems((prev) =>
      prev.map((i) => {
        if (i.product.id !== id) return i;
        const qty = Math.max(1, Math.min(Number(value) || 1, i.product.stock));
        return { ...i, quantity: qty };
      }),
    );

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.product.id !== id));

  const total = items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0);

  const handleSubmit = async () => {
    if (!customer.trim()) return setError('Escribe el nombre del cliente.');
    if (!items.length) return setError('Agrega al menos un producto.');
    setSaving(true);
    setError('');
    try {
      const order = await createOrder({
        customer: customer.trim(),
        notes,
        items: items.map((i) => ({ product: i.product.id, quantity: i.quantity })),
      });
      onCreated(order);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Nuevo pedido"
      subtitle="Registra el cliente y los productos del pedido."
      size="lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Guardando…' : 'Crear pedido'}
          </Button>
        </>
      }
    >
      <div className="field">
        <label htmlFor="order-customer">Cliente</label>
        <input
          id="order-customer"
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          placeholder="Nombre del cliente"
          autoFocus
        />
      </div>

      <div className="field">
        <label htmlFor="order-search">Agregar productos</label>
        <input
          id="order-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o código…"
        />
      </div>
      <div className="picker-results">
        {results.length === 0 && <p className="picker-empty">No hay productos disponibles con esa búsqueda.</p>}
        {results.map((p) => (
          <button key={p.id} type="button" className="picker-row" onClick={() => addProduct(p)}>
            <span>
              {p.name} <span className="muted">· {p.sku}</span>
            </span>
            <span className="muted">
              {p.stock} un. · {formatCurrency(Number(p.price))}
            </span>
          </button>
        ))}
      </div>

      {items.map(({ product, quantity }) => (
        <div className="line-item" key={product.id}>
          <div>
            <strong>{product.name}</strong>
            <div className="muted">{formatCurrency(Number(product.price))} c/u</div>
          </div>
          <div className="qty">
            <button type="button" onClick={() => setQty(product.id, quantity - 1)} aria-label="Restar">
              <Minus size={14} />
            </button>
            <input
              type="number"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQty(product.id, e.target.value)}
            />
            <button type="button" onClick={() => setQty(product.id, quantity + 1)} aria-label="Sumar">
              <Plus size={14} />
            </button>
          </div>
          <strong>{formatCurrency(Number(product.price) * quantity)}</strong>
          <button type="button" className="icon-btn" onClick={() => removeItem(product.id)} aria-label="Quitar">
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <div className="order-total">
        <span>Total</span>
        <strong>{formatCurrency(total)}</strong>
      </div>

      <div className="field" style={{ marginTop: 12 }}>
        <label htmlFor="order-notes">Notas (opcional)</label>
        <textarea id="order-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}
