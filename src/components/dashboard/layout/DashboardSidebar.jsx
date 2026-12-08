import { Link, useLocation, useNavigate } from 'react-router-dom'
import { RiSparklingFill } from 'react-icons/ri'
import {
  TbLayoutDashboard,
  TbBooks,
  TbRoute,
  TbClipboardCheck,
  TbBrain,
  TbChartBar,
  TbBulb,
  TbMessageChatbot,
  TbSettings,
  TbLogout,
  TbX,
} from 'react-icons/tb'

/**
 * Read the logged-in user from localStorage.
 * Returns a safe fallback object if the key is missing or unparseable.
 */
const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return { fullName: 'User', email: '', role: 'STUDENT' }
    return JSON.parse(raw)
  } catch {
    return { fullName: 'User', email: '', role: 'STUDENT' }
  }
}

/**
 * Convert backend role string to user-friendly label.
 * e.g. "STUDENT" → "Student",  "ADMIN" → "Admin"
 */
const formatRole = (role) =>
  role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : 'Student'

/**
 * Navigation items for the sidebar.
 * active:    true → rendered as fully interactive
 * active:    false → rendered as a "coming soon" placeholder
 */
const NAV_ITEMS = [
  { id: 'dashboard',        label: 'Dashboard',        icon: TbLayoutDashboard, href: '/dashboard',      active: true  },
  { id: 'assessments',      label: 'Assessments',      icon: TbClipboardCheck,  href: '/assessment/2',   active: true  },
  { id: 'learning-path',    label: 'Learning Path',    icon: TbRoute,           href: '/learning-path',  active: true  },
  { id: 'lessons',          label: 'Lessons',          icon: TbBooks,           href: '/lessons',        active: true  },
  { id: 'practice',         label: 'Practice',         icon: TbBrain,           href: '/practice',       active: true  },
  { id: 'progress',         label: 'Progress',         icon: TbChartBar,        href: '/progress',       active: true  },
  { id: 'recommendations',  label: 'Recommendations',  icon: TbBulb,            href: '/recommendations', active: true  },
  { id: 'ai-tutor',         label: 'AI Tutor',         icon: TbMessageChatbot,  href: '/ai-tutor',        active: true  },
  { id: 'profile',          label: 'Profile',          icon: TbSettings,        href: '/profile',         active: true  },
]

/**
 * DashboardSidebar — persistent left navigation rail.
 *
 * Desktop: always visible (240px wide).
 * Mobile:  hidden by default; slides in as a drawer when isOpen=true.
 *
 * Props:
 *   isOpen  — whether the mobile drawer is open
 *   onClose — callback to close the mobile drawer
 */
const DashboardSidebar = ({ isOpen, onClose }) => {
  const location  = useLocation()
  const navigate  = useNavigate()
  const user      = getStoredUser()
  const initial   = user.fullName?.charAt(0).toUpperCase() || 'U'
  const roleLabel = formatRole(user.role)

  /** Clear session and return to login */
  const handleLogout = () => {
    localStorage.removeItem('learnovaUser')
    onClose()
    navigate('/login')
  }

  const isCurrentPath = (href) =>
    href !== '#' && location.pathname === href

  return (
    <aside
      className={`db-sidebar${isOpen ? ' db-sidebar--open' : ''}`}
      aria-label="Dashboard navigation"
      id="dashboard-sidebar"
    >
      {/* ── Mobile close button ── */}
      <button
        type="button"
        className="db-sidebar__close"
        onClick={onClose}
        aria-label="Close navigation"
      >
        <TbX size={20} />
      </button>

      {/* ── Logo ── */}
      <Link
        to="/"
        className="db-sidebar__logo"
        aria-label="Learnova AI — go to homepage"
        onClick={onClose}
      >
        <span className="navbar__logo-icon" aria-hidden="true">
          <RiSparklingFill size={18} />
        </span>
        <span>
          Learnova&nbsp;<span className="navbar__logo-ai">AI</span>
        </span>
      </Link>

      {/* ── User profile mini block ── */}
      <div className="db-sidebar__user" aria-label="User profile">
        <div className="db-sidebar__user-avatar" aria-hidden="true">
          {initial}
        </div>
        <div className="db-sidebar__user-info">
          <span className="db-sidebar__user-name">{user.fullName}</span>
          <span className="db-sidebar__user-role">{roleLabel}</span>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav aria-label="Sidebar navigation" className="db-sidebar__nav">
        <p className="db-sidebar__nav-label" aria-hidden="true">Navigation</p>
        <ul role="menu" className="db-sidebar__list">
          {NAV_ITEMS.map((item) => {
            const Icon      = item.icon
            const isCurrent = isCurrentPath(item.href)

            return (
              <li key={item.id} role="none">
                {item.active ? (
                  <Link
                    to={item.href}
                    role="menuitem"
                    className={`db-sidebar__item${isCurrent ? ' db-sidebar__item--active' : ''}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={onClose}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    className="db-sidebar__item db-sidebar__item--soon"
                    aria-disabled="true"
                    title={`${item.label} — coming soon`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                    <span className="db-sidebar__soon-badge" aria-hidden="true">Soon</span>
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/* ── Logout ── */}
      <div className="db-sidebar__footer">
        <div className="db-sidebar__divider" aria-hidden="true" />
        <button
          type="button"
          className="db-sidebar__logout"
          aria-label="Logout and return to sign in"
          onClick={handleLogout}
        >
          <TbLogout size={18} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default DashboardSidebar
