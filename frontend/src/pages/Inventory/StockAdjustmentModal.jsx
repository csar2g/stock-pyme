import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { adjustStock } from '@/services/inventory';

export function StockAdjustmentModal({ product, onClose, onUpdated }) {
  const [quantity, setQuantity] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const delta = quantity === '' ? null : Number(quantity);
  const result = delta === null || !Number.isInteger(delta) ? null : product.stock + delta;

  async function handleSubmit(event) {
    event.preventDefault();
    if (delta === null || !Number.isInteger(delta) || delta === 0) {
      setError('Escribe una cantidad entera distinta de 0.');
      return;
    }
    if (product.stock + delta < 0) {
      setError('El ajuste no puede dejar existencias negativas.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await adjustStock(product.id, delta);
      onUpdated();
    } catch (requestError) {
      setError(requestError.message || 'No se pudo ajustar el inventario.');
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Ajustar existencias"
      subtitle={`${product.name} · Stock actual: ${product.stock} un.`}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>Cancelar</button>
          <Button type="submit" form="stock-adjustment-form" disabled={saving}>
            {saving ? 'Guardando…' : 'Aplicar ajuste'}
          </Button>
        </>
      )}
    >
      <form id="stock-adjustment-form" className="stock-adjustment" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="stock-adjustment-quantity">Ajuste de unidades</label>
          <input
            id="stock-adjustment-quantity"
            type="number"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="Ej. 5 o -3"
            autoFocus
          />
          <small className="muted">Usa un número positivo para sumar o negativo para restar.</small>
        </div>
        {result !== null && <p className="stock-adjustment__result">Stock resultante <strong>{result} un.</strong></p>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}