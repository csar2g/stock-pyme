import { getInitials } from '@/utils/format';
import './Avatar.css';
export function Avatar({ name, size = 'md' }) {
  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
