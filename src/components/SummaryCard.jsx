import '../styles/Dashboard.css';

export default function SummaryCard({
  title,
  value,
  icon,
  subtitle,
  trend,
  trendType,
  type,
}) {
  return (
    <div className={`summary-card card-${type}`}>
      <div className="card-header">
        <span className="card-title">{title}</span>
        <span className="card-icon">{icon}</span>
      </div>
      <div className="card-value">{value}</div>
      {subtitle && <div className="card-subtitle">{subtitle}</div>}
      {trend && (
        <div className={`card-trend ${trendType}`}>
          <span>{trendType === 'positive' ? '↑' : trendType === 'negative' ? '↓' : '→'}</span>
          <span>{trend}</span>
        </div>
      )}
    </div>
  );
}
