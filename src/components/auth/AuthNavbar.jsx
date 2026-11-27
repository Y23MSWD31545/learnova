import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RiSparklingFill } from 'react-icons/ri'
import { TbArrowLeft } from 'react-icons/tb'

const AuthNavbar = () => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}
      role="banner"
    >
      <div className="container navbar__inner">
        {/* Logo */}
        <Link
          to="/"
          className="navbar__logo"
          aria-label="Learnova AI — go to homepage"
        >
          <span className="navbar__logo-icon" aria-hidden="true">
            <RiSparklingFill size={20} />
          </span>
          <span>
            Learnova&nbsp;<span className="navbar__logo-ai">AI</span>
          </span>
        </Link>

        {/* Back to home */}
        <Link
          to="/"
          className="btn btn--ghost btn--sm auth-back-link"
          aria-label="Return to the Learnova AI homepage"
        >
          <TbArrowLeft size={16} aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </header>
  )
}

export default AuthNavbar
