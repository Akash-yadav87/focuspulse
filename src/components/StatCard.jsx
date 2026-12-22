export default function StatCard({ label, value, note, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-label">
        <span>{label}</span>
        {Icon && <Icon size={16} />}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}
