import { RiSparklingFill } from 'react-icons/ri'
import {
  TbBrandGithub,
  TbBrandTwitter,
  TbBrandLinkedin,
  TbBrandInstagram,
} from 'react-icons/tb'

const PRODUCT_LINKS = [
  { label: 'Features',         href: '#features' },
  { label: 'How It Works',    href: '#how-it-works' },
  { label: 'AI Tutor',        href: '#' },
  { label: 'Learning Paths',  href: '#' },
  { label: 'Progress Tracking', href: '#' },
]

const COMPANY_LINKS = [
  { label: 'About',    href: '#about' },
  { label: 'Blog',     href: '#' },
  { label: 'Careers',  href: '#' },
  { label: 'Contact',  href: '#' },
]

const SUPPORT_LINKS = [
  { label: 'Help Centre',     href: '#' },
  { label: 'Documentation',   href: '#' },
  { label: 'Privacy Policy',  href: '#' },
  { label: 'Terms of Service',href: '#' },
]

const SOCIAL_LINKS = [
  { icon: <TbBrandGithub size={18} />,    href: '#', label: 'GitHub' },
  { icon: <TbBrandTwitter size={18} />,   href: '#', label: 'Twitter / X' },
  { icon: <TbBrandLinkedin size={18} />,  href: '#', label: 'LinkedIn' },
  { icon: <TbBrandInstagram size={18} />, href: '#', label: 'Instagram' },
]

/**
 * Footer — multi-column footer with:
 *   - Brand column (logo, tagline, social links)
 *   - Product, Company, Support link columns
 *   - Bottom bar with copyright and legal links
 */
const Footer = () => (
  <footer className="footer" role="contentinfo">
    <div className="container">

      {/* Main Grid */}
      <div className="footer__grid">

        {/* Brand Column */}
        <div className="footer__brand">
          <a href="#home" className="navbar__logo" aria-label="Learnova AI — go to homepage">
            <span className="navbar__logo-icon" aria-hidden="true">
              <RiSparklingFill size={18} />
            </span>
            <span>
              Learnova&nbsp;<span className="navbar__logo-ai">AI</span>
            </span>
          </a>

          <p className="footer__tagline">
            An AI-driven personalized and adaptive education platform built for the
            future of learning.
          </p>

          <ul className="footer__social" role="list" aria-label="Social media links">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  className="footer__social-link"
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Product Links */}
        <nav aria-label="Product links">
          <p className="footer__col-title">Product</p>
          <ul className="footer__links" role="list">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="footer__link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Company Links */}
        <nav aria-label="Company links">
          <p className="footer__col-title">Company</p>
          <ul className="footer__links" role="list">
            {COMPANY_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="footer__link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Support Links */}
        <nav aria-label="Support links">
          <p className="footer__col-title">Support</p>
          <ul className="footer__links" role="list">
            {SUPPORT_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="footer__link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom Bar */}
      <div className="footer__bottom">
        <p className="footer__copy">
          © {new Date().getFullYear()} Learnova AI. Built as a final-year capstone
          project. All rights reserved.
        </p>
        <div className="footer__bottom-links">
          <a href="#" className="footer__bottom-link">Privacy Policy</a>
          <a href="#" className="footer__bottom-link">Terms of Service</a>
        </div>
      </div>

    </div>
  </footer>
)

export default Footer
