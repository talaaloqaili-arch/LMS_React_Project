import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import AuthShell from './AuthShell.jsx'
import { restoreAuth } from './authSlice.js'

function homeOf(user) {
  return user.role === 'admin' ? '/admin' : '/account'
}

function SessionStatus() {
  const dispatch = useDispatch()
  const { status, error } = useSelector((state) => state.auth)
  return (
    <AuthShell title="Floor Ready">
      {status === 'unavailable' ? (
        <>
          <p className="floor-auth-error" role="alert">{error.message}</p>
          <div className="floor-auth-actions">
            <button className="floor-auth-button" onClick={() => dispatch(restoreAuth())}>Try again</button>
          </div>
        </>
      ) : <p role="status">Checking your session…</p>}
    </AuthShell>
  )
}

export function AuthStartup({ children }) {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(restoreAuth()) }, [dispatch])
  return children
}

export function GuestOnly() {
  const { status, user } = useSelector((state) => state.auth)
  const { state } = useLocation()
  if (status === 'guest') return <Outlet />
  if (status !== 'authenticated') return <SessionStatus />

  const from = state?.from
  // Only resume protected routes this checkout owns. The route guard still checks the role.
  const destination = typeof from === 'string' && /^(?:\/admin(?:\/(?:users|approvals|reports))?|\/insights|\/account)$/i.test(from)
    && (!from.toLowerCase().startsWith('/admin') || user.role === 'admin')
    && (from.toLowerCase() !== '/insights' || user.role !== 'student') ? from : homeOf(user)
  return <Navigate to={destination} replace />
}

export function RequireRole({ roles }) {
  const { status, user } = useSelector((state) => state.auth)
  const { pathname } = useLocation()
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: pathname }} />
  if (status !== 'authenticated') return <SessionStatus />
  if (user.status === 'active' && roles.includes(user.role)) return <Outlet />

  return (
    <AuthShell title="Access restricted" text="Your account does not have access to this page.">
      <div className="floor-auth-actions"><Link className="floor-auth-button" to={homeOf(user)}>Back to your account</Link></div>
    </AuthShell>
  )
}
