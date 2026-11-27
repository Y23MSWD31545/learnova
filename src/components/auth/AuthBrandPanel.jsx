import { RiSparklingFill } from 'react-icons/ri'
import { TbRoute, TbBrain, TbBulb, TbTrendingUp } from 'react-icons/tb'

/**
 * Features shown in the left brand panel.
 * Exactly the 4 confirmed by the user in Phase 2 decisions.
 */
const FEATURES = [
  {
    icon: <TbRoute size={18} />,
    text: 'Personalized Learning Paths',
  },
  {
    icon: <TbBrain size={18} />,
    text: 'AI Tutor — Available 24/7',
  },
  {
    icon: <TbBulb size={18} />,
    text: 'Knowledge Gap Detection',
  },
  {
    icon: <TbTrendingUp size={18} />,
    text: 'Progress Tracking & Analytics',
  },
]

/**
 * AuthBrandPanel — left-hand decorative column on auth pages (desktop only).
 *
 * Shows:
 *   - Learnova AI large logo
 *   - Tagline + sub-text
 *   - 4 feature bullets (icons from react-icons)
 *   - Background glow orbs (same pattern as the landing hero)
 *
 * Hidden via CSS on mobile (< 900px) — the form takes full width instead.
 * Not marked aria-hidden because the content is meaningful on desktop.
 */
const AuthBrandPanel = () => (
  <div className="auth-brand">
    {/* Decorative glow orbs */}
    <div className="auth-brand__orb auth-brand__orb--1" aria-hidden="true" />
    <div className="auth-brand__orb auth-brand__orb--2" aria-hidden="true" />

    <div className="auth-brand__content">
      {/* Logo mark */}
      <div className="auth-brand__logo">
        <span
          className="navbar__logo-icon"
          style={{ width: 48, height: 48 }}
          aria-hidden="true"
        >
          <RiSparklingFill size={26} />
        </span>
        <span className="auth-brand__logo-text">
          Learnova&nbsp;<span className="navbar__logo-ai">AI</span>
        </span>
      </div>

      {/* Headline */}
      <h2 className="auth-brand__title">
        Your personalized AI learning journey starts here
      </h2>

      {/* Supporting text */}
      <p className="auth-brand__sub">
        Join the next generation of adaptive learners powered by
        cutting-edge artificial intelligence.
      </p>

      {/* Feature bullets */}
      <ul className="auth-brand__features" role="list">
        {FEATURES.map((feat) => (
          <li key={feat.text} className="auth-brand__feature">
            <span className="auth-brand__feature-icon" aria-hidden="true">
              {feat.icon}
            </span>
            <span>{feat.text}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
)

export default AuthBrandPanel
