
import {
  ArrowLeftRight,
  Boxes,
  LayoutGrid,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';

export const NAV_ITEMS = [
  {
    path: '/',
    label: 'Panel principal',
    icon: LayoutGrid,
    roles: ['propietario', 'administrador', 'vendedor', 'almacen'],
  },
  {
    path: '/catalogo',
    label: 'Catálogo',
    icon: Package,
    roles: ['propietario', 'administrador', 'vendedor', 'almacen'],
  },
  {
    path: '/inventario',
    label: 'Inventario',
    icon: Boxes,
    roles: ['propietario', 'administrador', 'vendedor', 'almacen'],
  },
  {
    path: '/pedidos',
    label: 'Pedidos',
    icon: ShoppingBag,
    roles: ['propietario', 'administrador', 'vendedor'],
  },
  {
    path: '/movimientos',
    label: 'Movimientos',
    icon: ArrowLeftRight,
    roles: ['propietario', 'administrador', 'almacen'],
  },
  {
    path: '/usuarios',
    label: 'Usuarios',
    icon: Users,
    roles: ['propietario', 'administrador'],
  },
];

export const rolesFor = (path) => {
  const item = NAV_ITEMS.find((item) => item.path === path);
  return item?.roles ?? [];
};

export const findNavItem = (pathname) =>
  NAV_ITEMS.find((item) =>
    item.path === '/'
      ? pathname === '/'
      : pathname === item.path || pathname.startsWith(`${item.path}/`)
  );


