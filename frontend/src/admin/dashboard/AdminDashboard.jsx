import { RefreshCw, UserCheck } from 'lucide-react'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import AdminDataState from '../components/AdminDataState.jsx'
import AdminStats from '../components/AdminStats.jsx'
import ColumnChart from '../components/ColumnChart.jsx'
import TopCourses from '../components/TopCourses.jsx'
import { formatMoney, plural, timeAgo } from '../format.js'
import { loadAdminDashboard } from '../store.js'

function RecentUsers({ users }) {
  return (
    <section className="admin-panel" aria-label="New users">
      <h2>New users</h2>
      {users.length === 0 ? <p>No registered users yet.</p> : (
        <ul className="admin-recent-users">
          {users.map((user) => (
            <li key={user.id}>
              <div>
                <b>{user.name}</b>
                <small>{user.role}{user.created_at && <>, joined <time dateTime={user.created_at}>{timeAgo(user.created_at)}</time></>}</small>
              </div>
              {user.status !== 'active' && <span className="admin-status-badge">{user.status}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function DashboardContent({ data }) {
  const { totals, revenue, new_users: users, top_courses: courses } = data
  const stats = [
    { label: 'Users', value: totals.users, note: `${plural(totals.students, 'student')}, ${plural(totals.instructors, 'approved instructor')}` },
    { label: 'Revenue', value: formatMoney(totals.revenue) },
    { label: 'Published courses', value: totals.courses },
    { label: 'Enrollments', value: totals.enrollments },
  ]

  return (
    <div className="admin-dashboard">
      {totals.pending_instructors > 0 && (
        <Link className="admin-approval-notice" to="/admin/approvals">
          <UserCheck size={24} aria-hidden="true" />
          <span><b>{plural(totals.pending_instructors, 'instructor')}</b> waiting for approval</span>
          <span className="admin-button">Review</span>
        </Link>
      )}
      <AdminStats items={stats} />
      <div className="admin-dashboard-columns">
        <section className="admin-panel admin-revenue-panel" aria-label="Revenue by month">
          <h2>Revenue by month</h2>
          {revenue.some((month) => month.revenue > 0) ? (
            <ColumnChart data={revenue} categoryKey="month" valueKey="revenue" label="Revenue" formatValue={formatMoney} fillPanel />
          ) : <p>No recorded payments in the last six months.</p>}
        </section>
        <RecentUsers users={users} />
      </div>
      <TopCourses courses={courses} />
    </div>
  )
}

export default function AdminDashboard() {
  const dispatch = useDispatch()
  const { status, data, error } = useSelector((state) => state.admin.dashboard)

  useEffect(() => {
    dispatch(loadAdminDashboard())
  }, [dispatch])

  const loading = status === 'idle' || status === 'loading'
  function refresh() {
    dispatch(loadAdminDashboard())
  }

  return (
    <>
      <header className="admin-page-heading">
        <h1>Dashboard</h1>
        <button type="button" className="admin-button admin-button-secondary admin-toolbar-button" aria-disabled={loading} onClick={() => {
          if (!loading) refresh()
        }}>
          <RefreshCw size={18} aria-hidden="true" />
          Refresh
        </button>
      </header>
      <AdminDataState status={status} data={data} error={error} label="dashboard" dashboard onRetry={refresh}>
        {(dashboard) => <DashboardContent data={dashboard} />}
      </AdminDataState>
    </>
  )
}
