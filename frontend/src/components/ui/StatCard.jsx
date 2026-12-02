import './StatCard.css';
export function StatCard({ label, value, hint, hintTone = 'default', icon, iconTone = 'neutral' }) {
  return (
    <div className="card stat-card">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        <span className={`stat-card__icon stat-card__icon--${iconTone}`}>{icon}</span>
      </div>
      <div className="stat-card__value-row">
        <span className="stat-card__value">{value}</span>
        <span className={`stat-card__hint ${hintTone === 'warning' ? 'text-warning' : ''}`}>{hint}</span>
      </div>
    </div>
  );
}
