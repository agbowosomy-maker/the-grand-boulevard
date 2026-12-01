
import "../../styles/stat-card.css";

export default function StatCard({
  label,
  value,
  description,
  icon,
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-icon">{icon}</span>
        <span className="stat-card-label">{label}</span>
      </div>

      <strong className="stat-card-value">
        {Number(value ?? 0).toLocaleString("en-GB")}
      </strong>

      {description && (
        <p className="stat-card-description">
          {description}
        </p>
      )}
    </article>
  );
}
