import AuthLayout from '../components/auth/AuthLayout'
import LoginForm  from '../components/auth/LoginForm'

/**
 * LoginPage — /login route.
 *
 * Composes AuthLayout (two-column wrapper with brand panel + footer)
 * and LoginForm (controlled form with client-side validation).
 *
 * Phase 2: frontend-only. No real auth / session / cookies.
 * Valid submit navigates to /dashboard (placeholder).
 * Phase 3+: replace navigate('/dashboard') in LoginForm with
 *   a real API call + token storage + protected route guard.
 */
const LoginPage = () => (
  <AuthLayout>
    <LoginForm />
  </AuthLayout>
)

export default LoginPage
