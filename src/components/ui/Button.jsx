/**
 * Button — reusable button / anchor primitive.
 *
 * Props:
 *   variant  — 'primary' | 'secondary' | 'ghost'  (default: 'primary')
 *   size     — 'sm' | 'md' | 'lg'                  (default: 'md')
 *   href     — if provided, renders an <a> instead of <button>
 *   onClick, type, className, children, ...rest
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  type = 'button',
  href,
  ...rest
}) => {
  const Tag = href ? 'a' : 'button'
  const classes = `btn btn--${variant} btn--${size}${className ? ` ${className}` : ''}`

  return (
    <Tag
      type={href ? undefined : type}
      href={href}
      className={classes}
      onClick={onClick}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Button
