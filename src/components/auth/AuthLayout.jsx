import AuthNavbar     from './AuthNavbar'
import AuthBrandPanel from './AuthBrandPanel'
import AuthFooter     from './AuthFooter'

/**
 * AuthLayout — shared two-column page wrapper for Login and Register.
 *
 * Structure:
 *   AuthNavbar  (sticky, slim, logo + back-to-home)
 *   ┌─────────────────┬─────────────────────────────┐
 *   │  AuthBrandPanel │  children (form card)       │
 *   │  (2fr, desktop) │  (3fr, desktop)             │
 *   └─────────────────┴─────────────────────────────┘
 *   AuthFooter  (minimal copyright)
 *
 * On mobile (< 900px): brand panel hidden, form panel is full-width.
 *
 * Props:
 *   children  — form content (LoginForm or RegisterForm)
 */
const AuthLayout = ({ children }) => (
  <div className="auth-page">
    {/* Accessibility: skip to the form */}
    <a href="#auth-form" className="skip-link">
      Skip to form
    </a>

    <AuthNavbar />

    <main className="auth-main" id="auth-form">
      <div className="auth-split">
        {/* Left — branding */}
        <AuthBrandPanel />

        {/* Right — form card */}
        <div className="auth-form-panel">
          <div className="auth-form-card">
            {children}
          </div>
        </div>
      </div>
    </main>

    <AuthFooter />
  </div>
)

export default AuthLayout
