import { useRef, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TbArrowRight } from 'react-icons/tb'
import Button              from '../ui/Button'
import FormField           from '../ui/FormField'
import PasswordInput       from '../ui/PasswordInput'
import PasswordStrengthBar from './PasswordStrengthBar'
import FormDivider         from '../ui/FormDivider'
import SocialAuthButton    from '../ui/SocialAuthButton'
import useForm             from '../../hooks/useForm'
import { registerUser }   from '../../services/api'

/* ---- Client-side validators ---------------------------------- */
const VALIDATORS = {
  fullName: (value) => {
    if (!value?.trim()) return 'Full name is required'
    if (value.trim().length < 2) return 'Name must be at least 2 characters'
    return null
  },
  email: (value) => {
    if (!value?.trim()) return 'Email address is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
      return 'Please enter a valid email address'
    return null
  },
  password: (value) => {
    if (!value) return 'Password is required'
    if (value.length < 8) return 'Password must be at least 8 characters'
    return null
  },
  confirmPassword: (value, all) => {
    if (!value) return 'Please confirm your password'
    if (value !== all?.password) return 'Passwords do not match'
    return null
  },
  terms: (value) => {
    if (!value) return 'You must accept the terms to continue'
    return null
  },
}

const INITIAL_VALUES = {
  fullName:        '',
  email:           '',
  password:        '',
  confirmPassword: '',
  terms:           false,
}

/**
 * RegisterForm — controlled registration form with:
 *   - Full name, email, password, confirm password (client-side validation)
 *   - Password show/hide toggle on both password fields
 *   - Real-time password strength bar (4 segments)
 *   - Terms & conditions checkbox (must be checked to submit)
 *   - Google OAuth placeholder
 *   - On valid submit → navigate('/dashboard')
 *   - Auto-focuses full name input on mount
 */
const RegisterForm = () => {
  const navigate = useNavigate()
  const nameRef  = useRef(null)

  // API-level feedback (cleared on each new submit attempt)
  const [apiError,    setApiError]    = useState(null)
  const [successMsg,  setSuccessMsg]  = useState(null)

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
  } = useForm(INITIAL_VALUES, VALIDATORS)

  /* Auto-focus the name field on mount */
  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  /**
   * Valid submit → call the Spring Boot register endpoint.
   * On success: show a confirmation banner, then redirect to /login.
   * On failure: show the backend error message inline.
   */
  const onSubmit = async (formValues) => {
    // Reset previous API messages
    setApiError(null)
    setSuccessMsg(null)

    try {
      await registerUser({
        fullName: formValues.fullName,
        email:    formValues.email,
        password: formValues.password,
        // confirmPassword and terms are frontend-only — not sent to backend
      })

      // Show success feedback before redirecting
      setSuccessMsg('Account created successfully! Redirecting to login…')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.')
    }
  }

  const termsHasError = !!(errors.terms && touched.terms)

  return (
    <div className="auth-form-content">

      {/* Form header */}
      <div className="auth-form-header">
        <h1 className="auth-form-title">Create your account</h1>
        <p className="auth-form-sub">
          Start your personalized AI learning journey today
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="auth-form"
        aria-label="Create account form"
      >
        {/* Full name */}
        <FormField
          ref={nameRef}
          id="reg-fullname"
          name="fullName"
          label="Full name"
          type="text"
          value={values.fullName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.fullName}
          touched={touched.fullName}
          placeholder="Your full name"
          autoComplete="name"
          required
        />

        {/* Email */}
        <FormField
          id="reg-email"
          name="email"
          label="Email address"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          touched={touched.email}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        {/* Password + strength bar */}
        <div>
          <PasswordInput
            id="reg-password"
            name="password"
            label="Password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.password}
            touched={touched.password}
            placeholder="Create a strong password"
            autoComplete="new-password"
            required
          />
          <PasswordStrengthBar password={values.password} />
        </div>

        {/* Confirm password */}
        <PasswordInput
          id="reg-confirm"
          name="confirmPassword"
          label="Confirm password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          touched={touched.confirmPassword}
          placeholder="Repeat your password"
          autoComplete="new-password"
          required
        />

        {/* Terms checkbox */}
        <div className={`form-field${termsHasError ? ' form-field--error' : ''}`}>
          <label className="form-check">
            <input
              type="checkbox"
              name="terms"
              id="reg-terms"
              checked={values.terms}
              onChange={handleChange}
              onBlur={handleBlur}
              className="form-check__input"
              aria-describedby={termsHasError ? 'reg-terms-error' : undefined}
              aria-required="true"
            />
            <span className="form-check__label">
              I agree to the{' '}
              <a href="#" className="auth-switch-link">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="auth-switch-link">
                Privacy Policy
              </a>
            </span>
          </label>
          {termsHasError && (
            <span
              id="reg-terms-error"
              className="form-field__error"
              role="alert"
              aria-live="polite"
            >
              {errors.terms}
            </span>
          )}
        </div>

        {/* API-level error banner */}
        {apiError && (
          <div
            className="auth-alert auth-alert--error"
            role="alert"
            aria-live="assertive"
          >
            ✕ {apiError}
          </div>
        )}

        {/* API-level success banner */}
        {successMsg && (
          <div
            className="auth-alert auth-alert--success"
            role="status"
            aria-live="polite"
          >
            ✓ {successMsg}
          </div>
        )}

        {/* Submit */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="auth-submit-btn"
          disabled={isSubmitting || !!successMsg}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Creating account…' : 'Create Account'}
          {!isSubmitting && <TbArrowRight size={18} aria-hidden="true" />}
        </Button>
      </form>

      {/* Social auth */}
      <FormDivider />
      <SocialAuthButton provider="google" comingSoon />

      {/* Switch to Login */}
      <p className="auth-switch-text">
        Already have an account?{' '}
        <Link to="/login" className="auth-switch-link">
          Sign in here
        </Link>
      </p>
    </div>
  )
}

export default RegisterForm
