import { useState } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

export function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirmar',
  onClose,
  onConfirm,
  danger = false,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (e) {
      setError(e.message || 'No se pudo completar la acción.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Volver
          </button>
          <Button type="button" className={danger ? 'btn-danger' : undefined} onClick={confirm} disabled={busy}>
            {busy ? 'Procesando…' : confirmLabel}
          </Button>
        </>
      )}
    >
      <p>{message}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
    </Modal>
  );
}