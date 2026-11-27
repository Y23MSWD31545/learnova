import AuthLayout   from '../components/auth/AuthLayout'
import RegisterForm  from '../components/auth/RegisterForm'

/**
 * RegisterPage — /register route.
 *
 * Composes AuthLayout (two-column wrapper with brand panel + footer)
 * and RegisterForm (controlled form with client-side validation and
 * password strength indicator).
 *
 * Phase 2: frontend-only. No real user creation / API calls.
 * Valid submit navigates to /dashboard (placeholder).
 * Phase 3+: replace navigate('/dashboard') in RegisterForm with
 *   a real API call + token storage + protected route guard.
 */
const RegisterPage = () => (
  <AuthLayout>
    <RegisterForm />
  </AuthLayout>
)

export default RegisterPage
