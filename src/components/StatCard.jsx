/**
 * Dashboard KPI / metric summary card.
 */
export default function StatCard({ label, value, meta, icon: Icon, tone = 'purple' }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value">{value}</div>
        {meta && <div className="stat-card__meta">{meta}</div>}
      </div>
      {Icon && (
        <div className={`stat-card__icon stat-card__icon--${tone}`} aria-hidden="true">
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
