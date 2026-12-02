import './ProductCell.css';
export function ProductCell({ name, sku, icon }) {
  return (
    <div className="product-cell">
      <span className="product-cell__icon">{icon}</span>
      <span className="product-cell__text">
        <strong>{name}</strong>
        <small>{sku}</small>
      </span>
    </div>
  );
}
