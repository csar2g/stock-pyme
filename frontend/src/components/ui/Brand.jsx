import { Package } from 'lucide-react';
import './Brand.css';
export function Brand() {
  return (
    <div className="brand">
      <span className="brand__logo">
        <Package size={20} />
      </span>
      <span className="brand__text">
        <strong>Catálogo e Inventario</strong>
        <small>Digital para PyME</small>
      </span>
    </div>
  );
}
