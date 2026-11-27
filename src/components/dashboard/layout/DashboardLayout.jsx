import { useState, useEffect } from 'react'
import DashboardSidebar from './DashboardSidebar'
import DashboardHeader  from './DashboardHeader'

/**
 * DashboardLayout — full-page application shell for all dashboard routes.
 *
 * Layout:
 *   ┌──────────────┬──────────────────────────────┐
 *   │  Sidebar     │  Header                      │
 *   │  (240px,     ├──────────────────────────────┤
 *   │  desktop)    │  <main> (scrollable content) │
 *   └──────────────┴──────────────────────────────┘
 *
 * Responsive:
 *   Desktop  → sidebar always visible
 *   Tablet / Mobile → sidebar hidden; hamburger in header opens drawer
 *
 * Props:
 *   children   — dashboard page content
 *   pageTitle  — shown in the header (default: "Dashboard")
 */
const DashboardLayout = ({ children, pageTitle = 'Dashboard' }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const openSidebar  = () => setSidebarOpen(true)
  const closeSidebar = () => setSidebarOpen(false)

  /* Escape key closes mobile drawer */
  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') closeSidebar() }
    if (sidebarOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.classList.add('menu-open')
    } else {
      document.body.classList.remove('menu-open')
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('menu-open')
    }
  }, [sidebarOpen])

  return (
    <div className="db-shell">
      {/* Accessibility: skip to main content */}
      <a href="#dashboard-main" className="skip-link">
        Skip to main content
      </a>

      {/* ── Sidebar ── */}
      <DashboardSidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      {/* ── Mobile backdrop ── */}
      {sidebarOpen && (
        <div
          className="db-shell__backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* ── Body (header + content) ── */}
      <div className="db-shell__body">
        <DashboardHeader
          pageTitle={pageTitle}
          onMenuClick={openSidebar}
          sidebarOpen={sidebarOpen}
        />

        <main
          className="db-shell__content"
          id="dashboard-main"
          aria-label="Dashboard content"
        >
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
