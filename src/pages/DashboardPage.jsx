import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import DashboardHome   from '../components/dashboard/sections/DashboardHome'

/**
 * DashboardPage — /dashboard route (Phase 3 — real implementation).
 *
 * This page is intentionally minimal: it mounts the DashboardLayout shell
 * and passes the DashboardHome content as children.
 *
 * The layout shell owns:
 *   - Persistent sidebar (desktop)
 *   - Mobile drawer + backdrop
 *   - Top header
 *   - Main content wrapper
 *
 * Phase 4+:
 *   - Wrap with <PrivateRoute> auth guard
 *   - Replace mock data imports with real API hooks per section
 */
const DashboardPage = () => (
  <DashboardLayout pageTitle="Dashboard">
    <DashboardHome />
  </DashboardLayout>
)

export default DashboardPage
