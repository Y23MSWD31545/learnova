/**
 * SectionHeader — consistent labelled heading block used across all sections.
 *
 * Props:
 *   badge    — string or JSX shown in a pill above the title
 *   title    — string or JSX (can contain gradient-text spans)
 *   subtitle — optional supporting description paragraph
 *   align    — 'center' | 'left'  (default: 'center')
 *   className — additional class string
 */
const SectionHeader = ({
  badge,
  title,
  subtitle,
  align = 'center',
  className = '',
}) => (
  <div className={`section-header section-header--${align}${className ? ` ${className}` : ''}`}>
    {badge && <span className="badge">{badge}</span>}
    <h2 className="section-header__title">{title}</h2>
    {subtitle && <p className="section-header__sub">{subtitle}</p>}
    <div className="grad-divider" />
  </div>
)

export default SectionHeader
