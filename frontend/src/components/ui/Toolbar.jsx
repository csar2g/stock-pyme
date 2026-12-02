import { ChevronDown, Download, Search } from 'lucide-react';
import { Button } from './Button';
import './Toolbar.css';
export function SearchInput({ value, onChange, placeholder, withIcon }) {
  return (
    <label className={`search-input ${withIcon ? 'search-input--icon' : ''}`}>
      <span className="sr-only">{placeholder}</span>
      {withIcon && <Search size={16} />}
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="filter-select">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}
export function ExportButton() {
  return (
    <Button variant="secondary" icon={<Download size={15} />}>
      Exportar
    </Button>
  );
}
/** Barra de filtros: búsqueda a la izquierda, filtros y exportar a la derecha */
export function Toolbar({ children }) {
  return <div className="toolbar">{children}</div>;
}
