import { TbMenu2, TbBell } from 'react-icons/tb'

/**
 * Read the logged-in user from localStorage.
 * Returns a safe fallback object if the key is missing or unparseable.
 */
const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return { fullName: 'User', avatar: 'U' }
    return JSON.parse(raw)
  } catch {
    return { fullName: 'User', avatar: 'U' }
  }
}

/**
 * Returns a time-appropriate greeting string.
 * @returns {'Good morning' | 'Good afternoon' | 'Good evening'}
 */
const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/**
 * DashboardHeader — sticky top bar for the dashboard shell.
 *
 * Structure:
 *   [Hamburger — mobile only] [Page title + greeting]  ...  [🔔] [Avatar]
 *
 * Props:
 *   pageTitle   — current page label (e.g. "Dashboard")
 *   onMenuClick — opens the mobile sidebar drawer
 *   sidebarOpen — current drawer state (for aria-expanded)
 */
const DashboardHeader = ({ pageTitle, onMenuClick, sidebarOpen }) => {
  const greeting  = getGreeting()
  const user      = getStoredUser()
  // Use just the first word of fullName as the greeting name
  const firstName = user.fullName?.split(' ')[0] || 'User'
  // Derive avatar initial from first character of fullName
  const initial   = user.fullName?.charAt(0).toUpperCase() || 'U'

  return (
    <header className="db-header" role="banner">
      {/* ── Left: Hamburger + Title ── */}
      <div className="db-header__left">
        {/* Hamburger — visible only on mobile/tablet */}
        <button
          type="button"
          className="db-header__hamburger"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
        >
          <TbMenu2 size={22} />
        </button>

        <div className="db-header__title-block">
          <h1 className="db-header__page-title">{pageTitle}</h1>
          <p className="db-header__greeting" aria-live="polite">
            {greeting}, <strong>{firstName}</strong> 👋
          </p>
        </div>
      </div>

      {/* ── Right: Notifications + Avatar ── */}
      <div className="db-header__right">
        {/* Notification bell */}
        <button
          type="button"
          className="db-header__icon-btn"
          aria-label="Notifications — 3 new"
        >
          <TbBell size={20} />
          <span className="db-header__notif-dot" aria-hidden="true">3</span>
        </button>

        {/* User avatar */}
        <button
          type="button"
          className="db-header__avatar"
          aria-label={`User menu — ${user.fullName}`}
        >
          {initial}
        </button>
      </div>
    </header>
  )
}

export default DashboardHeader
