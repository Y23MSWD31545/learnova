import { FcGoogle } from 'react-icons/fc'

/**
 * SocialAuthButton — OAuth provider placeholder button.
 *
 * Props:
 *   provider    — 'google' (only Google is supported as a placeholder in Phase 2)
 *   comingSoon  — boolean; when true the button is disabled and shows a "Soon" badge.
 *                 Defaults to true. Wire up real OAuth in a future phase.
 *
 * Phase 2 behaviour: Google login is a UI placeholder only.
 * No real OAuth flow is implemented. The button is disabled and
 * clearly labelled "Coming Soon".
 */
const PROVIDERS = {
  google: {
    icon:  <FcGoogle size={20} aria-hidden="true" />,
    label: 'Continue with Google',
  },
}

const SocialAuthButton = ({ provider = 'google', comingSoon = true }) => {
  const { icon, label } = PROVIDERS[provider] ?? PROVIDERS.google

  return (
    <button
      type="button"
      className={`social-auth-btn${comingSoon ? ' social-auth-btn--disabled' : ''}`}
      disabled={comingSoon}
      aria-label={comingSoon ? `${label} — Coming soon` : label}
      title={comingSoon ? 'Google sign-in will be available in a future release' : label}
    >
      {icon}
      <span>{label}</span>
      {comingSoon && (
        <span className="social-auth-btn__badge" aria-hidden="true">
          Soon
        </span>
      )}
    </button>
  )
}

export default SocialAuthButton
