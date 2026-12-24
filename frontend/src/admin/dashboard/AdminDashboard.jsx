import { useData } from '../../store/useData.js'
import { roleLabel, timeAgo } from '../../utils/format.js'
import { useTitle } from '../../utils/hooks.js'
import AdminError from '../components/AdminError.jsx'
import AdminLoading from '../components/AdminLoading.jsx'
import AdminStats from '../components/AdminStats.jsx'
import ColumnChart from '../components/ColumnChart.jsx'
import TopCourses from '../components/TopCourses.jsx'

// The first page of the admin: the big numbers, the activity chart, the new accounts and the top courses
export default function AdminDashboard() {
  useTitle('Dashboard')
  const { data, loading, error, reload } = useData('/admin/dashboard')

  return (
    <>
      <header className="admin-page-heading">
        <h1>Dashboard</h1>
      </header>
      {loading && <AdminLoading withStats />}
      {error && <AdminError error={error} reload={reload} />}
      {data && <DashboardContent data={data} />}
    </>
  )
}

function DashboardContent({ data }) {
  const { totals, activity, new_users: users, top_courses: courses } = data
  const stats = [
    { label: 'Employees', value: totals.employees },
    { label: 'Published courses', value: totals.courses },
    { label: 'Course joins', value: totals.enrollments },
    { label: 'Finished courses', value: totals.completions },
  ]

  return (
    <div className="admin-dashboard">
      <AdminStats items={stats} />
      <div className="admin-dashboard-columns">
        <section className="admin-panel admin-revenue-panel" aria-label="Finished courses by month">
          <h2>Finished courses by month</h2>
          {activity.some((month) => month.completions > 0) ? (
            <ColumnChart data={activity} categoryKey="month" valueKey="completions" label="Finished courses" allowDecimals={false} fillPanel />
          ) : <p>Nobody finished a course in the last six months.</p>}
        </section>
        <RecentUsers users={users} />
      </div>
      <TopCourses courses={courses} />
    </div>
  )
}

function RecentUsers({ users }) {
  return (
    <section className="admin-panel" aria-label="New accounts">
      <h2>New accounts</h2>
      {users.length === 0 ? <p>No accounts yet.</p> : (
        <ul className="admin-recent-users">
          {users.map((user) => (
            <li key={user.id}>
              <div>
                <b>{user.name}</b>
                <small>{roleLabel(user.role)}{user.created_at && <>, added <time dateTime={user.created_at}>{timeAgo(user.created_at)}</time></>}</small>
              </div>
              {user.status !== 'active' && <span className="admin-status-badge">{user.status}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
