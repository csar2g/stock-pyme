const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const pad = (n) => String(n).padStart(2, '0');
export const formatCurrency = (value) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
export const formatUnits = (n) => `${n} un.`;
/** +12 / −6 (con el signo menos tipográfico del prototipo) */
export const formatSignedQuantity = (n) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
export const formatTime = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
/** 7 nov 2026 */
export const formatShortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
};
/** 7 nov 2026, 10:24 */
export const formatShortDateTime = (iso, separator = ', ') =>
  `${formatShortDate(iso)}${separator}${formatTime(iso)}`;
/** Sábado, 7 de noviembre de 2026 */
export const formatLongDate = (date) => {
  const text = new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
};
export const getStockStatus = (stock, minStock) =>
  stock === 0 ? 'agotado' : stock < minStock ? 'bajo' : 'disponible';
export const getInitials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
