import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RiSparklingFill } from 'react-icons/ri'
import { TbMenu2, TbX } from 'react-icons/tb'

const NAV_LINKS = [
  { label: 'Home',        href: '#home' },
  { label: 'Features',   href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About',      href: '#about' },
]

/**
 * Navbar — sticky header with:
 *   - Learnova AI logo (icon mark + gradient text)
 *   - Desktop horizontal nav links
 *   - Login (ghost) + Get Started (primary) buttons
 *   - Mobile hamburger → slide-in right drawer
 *   - Scroll-aware frosted-glass background
 */
const Navbar = () => {
  const [scrolled, setScrolled]   = useState(false)
  const [menuOpen, setMenuOpen]   = useState(false)

  /* Scroll detection — applies frosted glass */
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  /* Lock body scroll & handle Escape key when drawer is open */
  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') setMenuOpen(false) }

    if (menuOpen) {
      document.body.classList.add('menu-open')
      document.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.classList.remove('menu-open')
    }

    return () => {
      document.body.classList.remove('menu-open')
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      {/* ── Main Header ── */}
      <header
        className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}
        role="banner"
      >
        <div className="container navbar__inner">

          {/* Logo */}
          <a href="#home" className="navbar__logo" aria-label="Learnova AI — go to homepage">
            <span className="navbar__logo-icon" aria-hidden="true">
              <RiSparklingFill size={20} />
            </span>
            <span>
              Learnova&nbsp;<span className="navbar__logo-ai">AI</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="navbar__nav">
            <ul className="navbar__links" role="list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="navbar__link">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="navbar__actions">
            <Link to="/login" className="btn btn--ghost btn--sm">Login</Link>
            <Link to="/register" className="btn btn--primary btn--sm">Get Started</Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="navbar__hamburger"
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <TbMenu2 size={24} />
          </button>
        </div>
      </header>

      {/* ── Mobile Backdrop ── */}
      {menuOpen && (
        <div
          className="mobile-backdrop"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile Slide-In Drawer ── */}
      <div
        id="mobile-menu"
        className={`mobile-drawer${menuOpen ? ' mobile-drawer--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        {/* Drawer Header */}
        <div className="mobile-drawer__header">
          <a
            href="#home"
            className="navbar__logo"
            onClick={closeMenu}
            aria-label="Learnova AI — go to homepage"
          >
            <span className="navbar__logo-icon" aria-hidden="true">
              <RiSparklingFill size={18} />
            </span>
            <span>
              Learnova&nbsp;<span className="navbar__logo-ai">AI</span>
            </span>
          </a>
          <button
            type="button"
            className="mobile-drawer__close"
            onClick={closeMenu}
            aria-label="Close navigation menu"
          >
            <TbX size={22} />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <nav aria-label="Mobile navigation">
          <ul className="mobile-drawer__links" role="list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="mobile-drawer__link"
                  onClick={closeMenu}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Drawer Action Buttons */}
        <div className="mobile-drawer__actions">
          <Link
            to="/login"
            className="btn btn--secondary btn--md"
            onClick={closeMenu}
          >
            Login
          </Link>
          <Link
            to="/register"
            className="btn btn--primary btn--md"
            onClick={closeMenu}
          >
            Get Started
          </Link>
        </div>
      </div>
    </>
  )
}

export default Navbar
