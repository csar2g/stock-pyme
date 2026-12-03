import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { createCategory, updateCategory } from '@/services/catalog';
import { errorMessage } from '@/utils/errors';
import '../Orders/OrderModals.css';

export function CategoryModal({ category, onClose, onSaved }) {
  const editing = Boolean(category);
  const [name, setName] = useState(category?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name.trim()) return setError('Escribe el nombre de la categoría.');
    setSaving(true);
    setError('');
    try {
      const saved = editing ? await updateCategory(category.id, name.trim()) : await createCategory(name.trim());
      onSaved(saved);
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editing ? 'Editar categoría' : 'Nueva categoría'}
      subtitle={editing ? 'Al renombrarla, se actualizan sus productos.' : 'Organiza tus productos por categoría.'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </>
      }
    >
      <div className="field">
        <label htmlFor="c-name">Nombre</label>
        <input
          id="c-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />
      </div>
      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}
