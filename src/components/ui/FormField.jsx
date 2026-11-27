import { forwardRef } from 'react'

/**
 * FormField — reusable labeled input with error and hint display.
 *
 * Props:
 *   id          — string (ties label + aria-describedby)
 *   label       — string
 *   type        — HTML input type (default: 'text')
 *   name        — string (form field name for useForm)
 *   value       — controlled value
 *   onChange    — change handler
 *   onBlur      — blur handler
 *   error       — error string from useForm
 *   touched     — boolean from useForm (errors only show when touched)
 *   required    — boolean
 *   placeholder — string
 *   hint        — helper text shown when field is valid/untouched
 *   autoComplete — string
 *   className   — additional wrapper class
 *
 * Supports forwardRef so consuming components can focus the input imperatively.
 */
const FormField = forwardRef(
  (
    {
      id,
      label,
      type = 'text',
      name,
      value,
      onChange,
      onBlur,
      error,
      touched,
      required,
      placeholder,
      hint,
      autoComplete,
      className = '',
      ...rest
    },
    ref
  ) => {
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

        <input
          ref={ref}
          id={id}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className="form-field__input"
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : hint ? `${id}-hint` : undefined}
          aria-required={required}
          autoComplete={autoComplete}
          required={required}
          {...rest}
        />

        {/* Hint (shown when no error) */}
        {hint && !hasError && (
          <span id={`${id}-hint`} className="form-field__hint">
            {hint}
          </span>
        )}

        {/* Error message */}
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
)

FormField.displayName = 'FormField'

export default FormField
