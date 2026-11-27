import { useState } from 'react'
import { TbEye, TbEyeOff } from 'react-icons/tb'

/**
 * PasswordInput — labeled password field with show/hide toggle.
 *
 * Replicates FormField structure internally so the eye button can be
 * absolutely positioned inside the input wrapper without breaking
 * label → input association or error display.
 *
 * Props mirror FormField (id, label, name, value, onChange, onBlur,
 * error, touched, required, placeholder, hint, autoComplete, className).
 */
const PasswordInput = ({
  id,
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  required,
  placeholder,
  hint,
  autoComplete = 'current-password',
  className = '',
}) => {
  const [visible, setVisible] = useState(false)
  const hasError = !!(error && touched)

  return (
    <div
      className={`form-field${hasError ? ' form-field--error' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <label htmlFor={id} className="form-field__label">
        {label}
        {required && (
          <span className="form-field__required" aria-hidden="true">
            {' '}*
          </span>
        )}
      </label>

      {/* Input + toggle wrapper */}
      <div className="password-wrap">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className="form-field__input password-wrap__input"
          aria-invalid={hasError}
          aria-describedby={
            hasError
              ? `${id}-error`
              : hint
              ? `${id}-hint`
              : undefined
          }
          aria-required={required}
          autoComplete={autoComplete}
          required={required}
        />

        {/* Eye toggle button */}
        <button
          type="button"
          className="password-wrap__toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          tabIndex={0}
        >
          {visible ? <TbEyeOff size={18} /> : <TbEye size={18} />}
        </button>
      </div>

      {/* Hint */}
      {hint && !hasError && (
        <span id={`${id}-hint`} className="form-field__hint">
          {hint}
        </span>
      )}

      {/* Error */}
      {hasError && (
        <span
          id={`${id}-error`}
          className="form-field__error"
          role="alert"
          aria-live="polite"
        >
          {error}
        </span>
      )}
    </div>
  )
}

export default PasswordInput
