import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { homeOf } from '../utils/constants.js'

// Protects a group of pages: <Route element={<RequireRole role="instructor" />}>
export default function RequireRole({ role }) {
  const user = useSelector((state) => state.auth.user)
  const { pathname, search } = useLocation()

  // A guest goes to the login page. "from" brings him back here after the login.
  if (!user) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} replace state={{ from: pathname + search }} />
  // Another role goes to its own first page
  if (user.role !== role) return <Navigate to={homeOf(user)} replace />
  return <Outlet />
}
