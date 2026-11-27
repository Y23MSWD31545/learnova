/**
 * FeatureCard — icon + title + description card for the features grid.
 *
 * Props:
 *   icon        — React node (e.g. a react-icons component)
 *   title       — string
 *   description — string
 *   className   — optional additional class string
 */
const FeatureCard = ({ icon, title, description, className = '' }) => (
  <div className={`feature-card${className ? ` ${className}` : ''}`}>
    <div className="feature-card__icon" aria-hidden="true">
      {icon}
    </div>
    <h3 className="feature-card__title">{title}</h3>
    <p className="feature-card__desc">{description}</p>
  </div>
)

export default FeatureCard
