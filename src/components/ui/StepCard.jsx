/**
 * StepCard — numbered process step card for How It Works section.
 *
 * Props:
 *   number      — string (e.g. '01')
 *   icon        — React node (optional supporting icon)
 *   title       — string
 *   description — string
 *   className   — optional additional class string
 */
const StepCard = ({ number, icon, title, description, className = '' }) => (
  <div className={`step-card${className ? ` ${className}` : ''}`}>
    <div className="step-card__number" aria-hidden="true">
      {number}
    </div>
    {icon && (
      <div className="step-card__icon" aria-hidden="true">
        {icon}
      </div>
    )}
    <h3 className="step-card__title">{title}</h3>
    <p className="step-card__desc">{description}</p>
  </div>
)

export default StepCard
