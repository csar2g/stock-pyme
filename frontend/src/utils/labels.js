export const ROLE_LABELS = {
  propietario: 'Propietario',
  administrador: 'Administrador',
  vendedor: 'Vendedor',
  almacen: 'Almacén',
};
export const ROLE_DESCRIPTIONS = {
  propietario: 'Acceso completo a todos los módulos y negocios.',
  administrador: 'Acceso completo al negocio y gestión de usuarios.',
  vendedor: 'Consulta catálogo y existencias; registra y gestiona pedidos.',
  almacen: 'Gestiona productos, entradas, salidas y movimientos de inventario.',
};
export const STOCK_STATUS = {
  agotado: { label: 'Agotado', tone: 'danger' },
  bajo: { label: 'Stock bajo', tone: 'warning' },
  disponible: { label: 'Disponible', tone: 'success' },
};
export const ORDER_STATUS = {
  por_confirmar: { label: 'Por confirmar', tone: 'warning' },
  por_preparar: { label: 'Por preparar', tone: 'warning' },
  en_preparacion: { label: 'En preparación', tone: 'success' },
  entregado: { label: 'Entregado', tone: 'neutral' },
  cancelado: { label: 'Cancelado', tone: 'danger' },
};
export const MOVEMENT_TYPE = {
  entrada: { label: 'Entrada', tone: 'success' },
  salida: { label: 'Salida', tone: 'neutral' },
  ajuste: { label: 'Ajuste', tone: 'warning' },
};
export const USER_STATUS = {
  activo: { label: 'Activo', tone: 'success' },
  invitacion_enviada: { label: 'Invitación enviada', tone: 'warning' },
};
