/**
 * StatCard — capability/metric display card for the Stats section.
 *
 * Props:
 *   icon      — React node (icon displayed above value)
 *   value     — string  (e.g. '6+', '24/7', '4-Step')
 *   label     — string  (descriptive label below value)
 *   className — optional additional class string
 */
const StatCard = ({ icon, value, label, className = '' }) => (
  <div className={`stat-card${className ? ` ${className}` : ''}`}>
    {icon && (
      <div className="stat-card__icon" aria-hidden="true">
        {icon}
      </div>
    )}
    <div className="stat-card__value">{value}</div>
    <div className="stat-card__label">{label}</div>
  </div>
)

export default StatCard
