import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { advanceOrder, cancelOrder, getOrder } from '@/services/orders';
import { formatCurrency, formatShortDate, formatTime } from '@/utils/format';
import { ORDER_STATUS } from '@/utils/labels';
import './OrderModals.css';

export function OrderDetailModal({ orderId, onClose, onChanged }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getOrder(orderId)
      .then((o) => active && setOrder(o))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [orderId]);

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      const updated = await fn(orderId);
      setOrder(updated);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const ADVANCE_LABEL = {
	por_confirmar: 'Confirmar pedido',
	por_preparar: 'Pasar a preparación',
	en_preparacion: 'Marcar como entregado',
  };

  const canAdvance = order && ADVANCE_LABEL[order.status];

  return (
    <Modal
      title={order ? `Pedido #${order.number}` : 'Pedido'}
      subtitle={order && `${formatShortDate(order.created_at)} · ${formatTime(order.created_at)}`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cerrar
          </button>
			{canAdvance && (
			  <>
				<button
				  type="button"
				  className="btn-ghost btn-danger-ghost"
				  disabled={busy}
          onClick={() => setConfirmCancel(true)}
				>
				  Cancelar pedido
				</button>
				<Button disabled={busy} onClick={() => run(advanceOrder)}>
				  {ADVANCE_LABEL[order.status]}
				</Button>
			  </>
			)}
        </>
      }
    >
      {loading && <p className="muted">Cargando…</p>}
      {error && <p className="form-error">{error}</p>}

      {order && (
        <>
          <dl className="detail-grid">
            <div>
              <dt>Cliente</dt>
              <dd>{order.customer}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>
                <Badge tone={ORDER_STATUS[order.status].tone}>{ORDER_STATUS[order.status].label}</Badge>
              </dd>
            </div>
            {order.delivered_at && (
              <div>
                <dt>Entregado</dt>
                <dd>{formatShortDate(order.delivered_at)}</dd>
              </div>
            )}
            {order.notes && (
              <div>
                <dt>Notas</dt>
                <dd>{order.notes}</dd>
              </div>
            )}
          </dl>

          <table className="items-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th className="num">Cant.</th>
                <th className="num">Precio</th>
                <th className="num">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td>
                    {i.product_name} <span className="muted">· {i.sku}</span>
                  </td>
                  <td className="num">{i.quantity}</td>
                  <td className="num">{formatCurrency(Number(i.unit_price))}</td>
                  <td className="num">{formatCurrency(Number(i.subtotal))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="order-total">
            <span>Total</span>
            <strong>{formatCurrency(Number(order.total))}</strong>
          </div>
        </>
      )}
      {confirmCancel && (
        <ConfirmModal
          title="Cancelar pedido"
          message="¿Quieres cancelar este pedido? El stock se devolverá al inventario."
          confirmLabel="Cancelar pedido"
          danger
          onClose={() => setConfirmCancel(false)}
          onConfirm={async () => {
            await run(cancelOrder);
            setConfirmCancel(false);
          }}
        />
      )}
    </Modal>
  );
}
