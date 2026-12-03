import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { formatShortDateTime, formatSignedQuantity } from '@/utils/format';
import { MOVEMENT_TYPE } from '@/utils/labels';
import '../Orders/OrderModals.css';

export function MovementDetailModal({ movement, onClose }) {
  const m = movement;
  return (
    <Modal
      title="Detalle del movimiento"
      subtitle={formatShortDateTime(m.created_at, ' · ')}
      onClose={onClose}
      footer={
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cerrar
        </button>
      }
    >
      <dl className="detail-grid">
        <div>
          <dt>Producto</dt>
          <dd>{m.product_name}</dd>
        </div>
        <div>
          <dt>Código</dt>
          <dd>{m.sku}</dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>
            <Badge tone={MOVEMENT_TYPE[m.type].tone}>{MOVEMENT_TYPE[m.type].label}</Badge>
          </dd>
        </div>
        <div>
          <dt>Cantidad</dt>
          <dd>{formatSignedQuantity(m.quantity)} un.</dd>
        </div>
        <div>
          <dt>Stock anterior</dt>
          <dd>{m.stock_before} un.</dd>
        </div>
        <div>
          <dt>Stock resultante</dt>
          <dd>{m.stock_after} un.</dd>
        </div>
        <div>
          <dt>Responsable</dt>
          <dd>{m.responsible_name || '—'}</dd>
        </div>
        {m.reference && (
          <div>
            <dt>Referencia</dt>
            <dd>{m.reference}</dd>
          </div>
        )}
        {m.notes && (
          <div>
            <dt>Notas</dt>
            <dd>{m.notes}</dd>
          </div>
        )}
      </dl>
    </Modal>
  );
}
