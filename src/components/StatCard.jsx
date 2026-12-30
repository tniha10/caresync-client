export default function StatCard({ label, value, hint, icon: Icon, tone = "primary" }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-head">
        <span className="stat-label">{label}</span>
        {Icon && <span className="stat-icon"><Icon size={18} /></span>}
      </div>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
