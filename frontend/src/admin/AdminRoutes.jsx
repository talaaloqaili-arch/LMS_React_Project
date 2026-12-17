import '@fontsource-variable/archivo/standard.css'
import { ChartColumn, FileChartColumn, LayoutDashboard, UserCheck, Users } from 'lucide-react'
import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from './AdminLayout.jsx'
import { AdminLoading } from './components/AdminDataState.jsx'
import { loadAdminSession } from './store.js'
import './admin.css'

const AdminDashboard = lazy(() => import('./dashboard/AdminDashboard.jsx'))
const AdminUsers = lazy(() => import('./users/AdminUsers.jsx'))
const AdminApprovals = lazy(() => import('./approvals/AdminApprovals.jsx'))
const AdminReports = lazy(() => import('./reports/AdminReports.jsx'))
const AdminInsights = lazy(() => import('./insights/AdminInsights.jsx'))

const pages = [
  { path: '/admin', title: 'Dashboard', icon: LayoutDashboard, Page: AdminDashboard },
  { path: '/admin/users', title: 'Users', icon: Users, Page: AdminUsers },
  { path: '/admin/approvals', title: 'Instructor approvals', icon: UserCheck, Page: AdminApprovals },
  { path: '/admin/reports', title: 'Reports', icon: FileChartColumn, Page: AdminReports },
  { path: '/insights', title: 'Insights', icon: ChartColumn, Page: AdminInsights },
]

function AdminAccess() {
  const dispatch = useDispatch()
  const { status, user, error } = useSelector((state) => state.admin.session)
  const { pathname } = useLocation()
  const title = pages.find((page) => page.path === pathname.toLowerCase().replace(/\/+$/, ''))?.title

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = title ? `${title} | Floor Ready` : 'Floor Ready'
    return () => { document.title = previousTitle }
  }, [title])

  useEffect(() => {
    dispatch(loadAdminSession())
  }, [dispatch])

  if (status === 'ready' && user?.role === 'admin' && user.status === 'active') return <Outlet />

  const denied = status === 'ready' || error?.status === 403
  const signedOut = error?.status === 401

  return (
    <main className="floor-admin admin-access">
      <div className="admin-panel">
        <h1>Floor Ready</h1>
        {status === 'idle' || status === 'loading' ? (
          <p role="status">Checking administrator access…</p>
        ) : (
          <>
            <p role="alert">
              {signedOut && 'Sign in to Floor Ready with an administrator account to continue.'}
              {denied && 'This page requires an active administrator account.'}
              {!signedOut && !denied && 'Could not verify administrator access.'}
            </p>
            {!denied && (
              <button type="button" className="admin-button" onClick={() => dispatch(loadAdminSession())}>
                Try again
              </button>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default function AdminRoutes({ fallback }) {
  return (
    <Routes>
      <Route element={<AdminAccess />}>
        <Route element={<AdminLayout pages={pages} />}>
          {pages.map(({ path, title, Page }) => (
            <Route key={path} path={path} element={
              <Suspense fallback={<AdminLoading label={title.toLowerCase()} dashboard={path === '/admin'} />}>
                <Page />
              </Suspense>
            } />
          ))}
        </Route>
      </Route>
      <Route path="*" element={fallback} />
    </Routes>
  )
}
