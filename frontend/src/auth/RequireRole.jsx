import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { homeOf } from '../utils/constants.js'

// Protects a group of pages: <Route element={<RequireRole roles={['instructor']} />}>
export default function RequireRole({ roles }) {
  const user = useSelector((state) => state.auth.user)
  const { pathname, search } = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  if (!roles.includes(user.role)) return <Navigate to={homeOf(user)} replace />
  return <Outlet />
}
