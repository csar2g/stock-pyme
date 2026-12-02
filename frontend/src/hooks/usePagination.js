import { useState } from 'react';
/** Estado de paginación de la UI. Conecta `page` a tu API cuando exista backend. */
export function usePagination(totalPages) {
  const [page, setPage] = useState(1);
  const goTo = (p) => setPage(Math.min(Math.max(1, p), totalPages));
  return { page, goTo, reset: () => setPage(1) };
}
