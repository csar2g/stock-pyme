import { ArrowLeftRight, Boxes, LayoutGrid, Package, ShoppingBag, Users } from 'lucide-react';
/** Menú lateral + permisos por rol (según "Un acceso para cada responsabilidad"). */
export const NAV_ITEMS = [
  { path: '/', label: 'Panel principal', icon: LayoutGrid, roles: ['administrador', 'vendedor', 'almacen'] },
  { path: '/catalogo', label: 'Catálogo', icon: Package, roles: ['administrador', 'vendedor', 'almacen'] },
  { path: '/inventario', label: 'Inventario', icon: Boxes, roles: ['administrador', 'vendedor', 'almacen'] },
  { path: '/pedidos', label: 'Pedidos', icon: ShoppingBag, roles: ['administrador', 'vendedor'] },
  { path: '/movimientos', label: 'Movimientos', icon: ArrowLeftRight, roles: ['administrador', 'almacen'] },
  { path: '/usuarios', label: 'Usuarios', icon: Users, roles: ['administrador'] },
];
export const rolesFor = (path) => NAV_ITEMS.find((i) => i.path === path)?.roles ?? ['administrador'];
export const findNavItem = (pathname) =>
  NAV_ITEMS.find((i) => (i.path === '/' ? pathname === '/' : pathname.startsWith(i.path)));
