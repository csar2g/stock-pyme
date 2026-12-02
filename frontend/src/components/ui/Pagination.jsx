import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';
function getPages(page, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, '…', total];
  if (page >= total - 2) return [1, '…', total - 2, total - 1, total];
  return [1, '…', page, '…', total];
}
export function Pagination({ page, totalPages, pageSize, totalItems, itemLabel, onChange }) {
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);
  return (
    <div className="pagination">
      <span className="pagination__summary">
        Mostrando {from}–{to} de {totalItems} {itemLabel}
      </span>
      <nav className="pagination__nav" aria-label="Paginación">
        <button
          type="button"
          className="pagination__btn"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={14} /> Anterior
        </button>
        {getPages(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="pagination__gap">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              className={`pagination__btn pagination__btn--num ${p === page ? 'is-active' : ''}`}
              onClick={() => onChange(p)}
            >
              {p}
            </button>
          ),
        )}
        <button
          type="button"
          className="pagination__btn"
          disabled={page === totalPages}
          onClick={() => onChange(page + 1)}
        >
          Siguiente <ChevronRight size={14} />
        </button>
      </nav>
    </div>
  );
}
