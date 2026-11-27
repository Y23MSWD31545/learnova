/**
 * PasswordStrengthBar — real-time 4-segment visual strength indicator.
 *
 * Strength is computed purely client-side based on:
 *   - Length ≥ 8 characters
 *   - At least one uppercase letter
 *   - At least one number
 *   - At least one special character
 *
 * Each criterion adds 1 segment (0–4 total).
 * Not a security guarantee — purely a UX helper to encourage stronger passwords.
 *
 * Props:
 *   password — string (current password field value)
 *
 * Only renders when password is non-empty.
 */

const STRENGTH_LEVELS = [
  { label: '',           color: '' },                        // 0 — empty, hidden
  { label: 'Very Weak',  color: 'hsl(0, 70%, 58%)' },       // 1 — danger
  { label: 'Weak',       color: 'hsl(38, 92%, 50%)' },      // 2 — amber
  { label: 'Fair',       color: 'hsl(195, 85%, 55%)' },     // 3 — cyan (accent2)
  { label: 'Strong',     color: 'hsl(142, 70%, 45%)' },     // 4 — success
]

const getStrength = (password) => {
  if (!password) return 0
  let score = 0
  if (password.length >= 8)            score++
  if (/[A-Z]/.test(password))          score++
  if (/[0-9]/.test(password))          score++
  if (/[^A-Za-z0-9]/.test(password))  score++
  return score
}

const PasswordStrengthBar = ({ password }) => {
  if (!password) return null

  const score  = getStrength(password)
  const { label, color } = STRENGTH_LEVELS[score]

  return (
    <div
      className="pwd-strength"
      aria-label={`Password strength: ${label || 'Very Weak'}`}
      role="status"
      aria-live="polite"
    >
      <div className="pwd-strength__bar" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="pwd-strength__segment"
            style={
              i <= score
                ? { background: color, borderColor: 'transparent' }
                : undefined
            }
          />
        ))}
      </div>

      {label && (
        <span className="pwd-strength__label" style={{ color }}>
          {label}
        </span>
      )}
    </div>
  )
}

export default PasswordStrengthBar
