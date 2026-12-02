import { Coffee, Droplet, Package, Wheat } from 'lucide-react';
const ICONS = { box: Package, droplet: Droplet, coffee: Coffee, wheat: Wheat };
export function ProductIcon({ name, size = 16 }) {
  const Icon = ICONS[name];
  return <Icon size={size} />;
}
