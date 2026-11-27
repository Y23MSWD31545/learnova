import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TbArrowRight } from 'react-icons/tb'
import Button          from '../ui/Button'
import FormField       from '../ui/FormField'
import PasswordInput   from '../ui/PasswordInput'
import FormDivider     from '../ui/FormDivider'
import SocialAuthButton from '../ui/SocialAuthButton'
import useForm         from '../../hooks/useForm'
import { loginUser }  from '../../services/api'

/* ---- Client-side validators ---------------------------------- */
const VALIDATORS = {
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
  rememberMe: () => null,
}

const INITIAL_VALUES = {
  email:      '',
  password:   '',
  rememberMe: false,
}

/**
 * LoginForm — controlled login form with:
 *   - Email + Password fields (client-side validation)
 *   - Password show/hide toggle
 *   - Remember me checkbox (UI-only)
 *   - "Forgot password?" inline reset feedback (no API)
 *   - Google OAuth placeholder
 *   - On valid submit → navigate('/dashboard')
 *   - Auto-focuses email input on mount
 */
const LoginForm = () => {
  const navigate  = useNavigate()
  const emailRef  = useRef(null)
  const [forgotSent, setForgotSent] = useState(false)
  const [forgotTimer, setForgotTimer] = useState(null)

  // API-level error feedback (cleared on each new submit attempt)
  const [apiError, setApiError] = useState(null)

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
  } = useForm(INITIAL_VALUES, VALIDATORS)

  /* Auto-focus the email field on mount */
  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  /* Clean up any pending forgot-password timer on unmount */
  useEffect(() => {
    return () => {
      if (forgotTimer) clearTimeout(forgotTimer)
    }
  }, [forgotTimer])

  /**
   * Valid submit → POST /api/auth/login
   *
   * On success:
   *   - Store { id, fullName, email, role, createdAt } in localStorage
   *     under the key "learnovaUser". Password is NEVER stored.
   *   - Navigate to /dashboard.
   *
   * On failure:
   *   - 401 / bad credentials → "Invalid email or password"
   *   - Network / server down → "Unable to connect to server. Please try again."
   */
  const onSubmit = async (formValues) => {
    setApiError(null)

    try {
      const userData = await loginUser({
        email:    formValues.email,
        password: formValues.password,
      })

      // Persist only the safe user fields — never the password
      localStorage.setItem('learnovaUser', JSON.stringify({
        id:        userData.id,
        fullName:  userData.fullName,
        email:     userData.email,
        role:      userData.role,
        createdAt: userData.createdAt,
      }))

      navigate('/dashboard')
    } catch (err) {
      // Distinguish network failures from credential errors
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setApiError('Unable to connect to server. Please try again.')
      } else if (
        err.message?.toLowerCase().includes('invalid') ||
        err.message?.toLowerCase().includes('credentials') ||
        err.message?.toLowerCase().includes('password') ||
        err.message?.toLowerCase().includes('unauthorized') ||
        err.message?.toLowerCase().includes('401')
      ) {
        setApiError('Invalid email or password.')
      } else {
        // Surface the exact backend message, or a safe fallback
        setApiError(err.message || 'Invalid email or password.')
      }
    }
  }

  /** Forgot password — UI-only inline feedback, no API call */
  const handleForgotPassword = (e) => {
    e.preventDefault()
    if (forgotTimer) clearTimeout(forgotTimer)
    setForgotSent(true)
    const timer = setTimeout(() => setForgotSent(false), 6000)
    setForgotTimer(timer)
  }

  return (
    <div className="auth-form-content">

      {/* Form header */}
      <div className="auth-form-header">
        <h1 className="auth-form-title">Welcome back</h1>
        <p className="auth-form-sub">
          Sign in to continue your learning journey
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="auth-form"
        aria-label="Sign in form"
      >
        {/* Email */}
        <FormField
          ref={emailRef}
          id="login-email"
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

        {/* Password */}
        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          touched={touched.password}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {/* Remember me + Forgot password row */}
        <div className="auth-form-row">
          <label className="form-check">
            <input
              type="checkbox"
              name="rememberMe"
              id="login-remember"
              checked={values.rememberMe}
              onChange={handleChange}
              className="form-check__input"
            />
            <span className="form-check__label">Remember me</span>
          </label>

          <button
            type="button"
            className="forgot-link"
            onClick={handleForgotPassword}
            aria-label="Send password reset email"
          >
            Forgot password?
          </button>
        </div>

        {/* Inline forgot-password feedback (no API) */}
        {forgotSent && (
          <div
            className="auth-alert auth-alert--success"
            role="alert"
            aria-live="assertive"
          >
            ✓ If an account exists for that email, a reset link has been sent.
          </div>
        )}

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

        {/* Submit */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="auth-submit-btn"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? 'Signing in…' : 'Sign In'}
          {!isSubmitting && <TbArrowRight size={18} aria-hidden="true" />}
        </Button>
      </form>

      {/* Social auth */}
      <FormDivider />
      <SocialAuthButton provider="google" comingSoon />

      {/* Switch to Register */}
      <p className="auth-switch-text">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="auth-switch-link">
          Create one here
        </Link>
      </p>
    </div>
  )
}

export default LoginForm
