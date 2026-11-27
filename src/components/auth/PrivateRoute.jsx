import { Navigate, useLocation } from 'react-router-dom'

/**
 * PrivateRoute — wraps routes that require authentication.
 *
 * Reads the session from localStorage under the key 'learnovaUser'.
 * If no valid session exists, redirects to /login, preserving the
 * intended destination via location state so the user can be
 * sent back after a successful login.
 */
const PrivateRoute = ({ children }) => {
  const location = useLocation()

  const isAuthenticated = (() => {
    try {
      const raw = localStorage.getItem('learnovaUser')
      if (!raw) return false
      const parsed = JSON.parse(raw)
      return !!(parsed?.id)
    } catch {
      return false
    }
  })()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  return children
}

export default PrivateRoute
