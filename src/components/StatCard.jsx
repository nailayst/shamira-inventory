export default function StatCard({
  title,
  value = '—',
  description,
  icon: Icon,
  variant = 'primary',
}) {
  return (
    <div className={`stat-card stat-${variant}`}>
      <div className="stat-icon">
        <Icon size={22} />
      </div>

      <p className="stat-title">{title}</p>

      <h2 className="stat-value">{value}</h2>

      <p className="stat-description">{description}</p>
    </div>
  )
}