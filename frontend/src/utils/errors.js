const FIELD_LABELS = {
  name: 'Nombre',
  sku: 'Código',
  category: 'Categoría',
  price: 'Precio',
  min_stock: 'Stock mínimo',
  location: 'Ubicación',
  initial_stock: 'Stock inicial',
};

export function errorMessage(e) {
  const d = e?.data;
  if (d && typeof d === 'object' && !d.detail) {
    const msgs = Object.entries(d).flatMap(([field, v]) =>
      (Array.isArray(v) ? v : [v]).map((m) => `${FIELD_LABELS[field] ?? field}: ${m}`),
    );
    if (msgs.length) return msgs.join(' ');
  }
  return e?.message || 'Ocurrió un error.';
}
