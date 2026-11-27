/**
 * AuthFooter — minimal copyright footer for auth pages.
 *
 * Intentionally simpler than the landing page Footer — no navigation
 * columns, just copyright text and two legal links. Keeps auth pages
 * clean and focused on the form.
 */
const AuthFooter = () => (
  <footer className="auth-footer" role="contentinfo">
    <p className="auth-footer__copy">
      © {new Date().getFullYear()} Learnova AI. All rights reserved.
    </p>
    <nav aria-label="Legal links" className="auth-footer__links">
      <a href="#" className="auth-footer__link">
        Privacy Policy
      </a>
      <a href="#" className="auth-footer__link">
        Terms of Service
      </a>
    </nav>
  </footer>
)

export default AuthFooter
