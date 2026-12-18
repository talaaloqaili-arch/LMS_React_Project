import { Ban, RotateCcw, Trash2 } from 'lucide-react'
import { useContext, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx'
import AdminDataState from '../components/AdminDataState.jsx'
import AdminDialog from '../components/AdminDialog.jsx'
import AdminPagination from '../components/AdminPagination.jsx'
import { AdminNotificationContext } from '../components/adminNotificationContext.js'
import { formatDate } from '../format.js'
import { deleteAdminUser, loadAdminUsers, updateAdminUserStatus } from '../store.js'

const initialFilters = { search: '', role: '', status: '', page: 1 }

function UserStatus({ status }) {
  return <span className={`admin-status-badge admin-capitalize admin-status-${status}`}>{status}</span>
}

function UserDetails({ user, fallbackFocus, onClose }) {
  return (
    <AdminDialog title="User details" fallbackFocus={fallbackFocus} onClose={onClose}>
      <dl className="admin-user-details">
        <div><dt>Full name</dt><dd>{user.name}</dd></div>
        <div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Role</dt><dd className="admin-capitalize">{user.role}</dd></div>
        <div><dt>Account status</dt><dd><UserStatus status={user.status} /></dd></div>
        <div><dt>Registration date</dt><dd>
          {user.created_at ? <time dateTime={user.created_at}>{formatDate(user.created_at)}</time> : 'Unavailable'}
        </dd></div>
        <div><dt>Account ID</dt><dd>{user.id}</dd></div>
      </dl>
    </AdminDialog>
  )
}

function UserTable({ users, busy, onAction, onDetails }) {
  return (
    <div className="admin-table-wrap" role="region" aria-label="User accounts" tabIndex={0}>
      <table className="admin-table admin-users-table">
        <thead>
          <tr>
            <th scope="col">User</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Joined</th>
            <th scope="col"><span className="admin-visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <th scope="row">
                <button className="admin-user-name" type="button" aria-haspopup="dialog" onClick={() => onDetails(user)}>
                  {user.name}<span className="admin-visually-hidden">, view details</span>
                </button>
                <small>{user.email}</small>
              </th>
              <td className="admin-capitalize">{user.role}</td>
              <td><UserStatus status={user.status} /></td>
              <td>{user.created_at && <time dateTime={user.created_at}>{formatDate(user.created_at)}</time>}</td>
              <td>
                {user.role !== 'admin' && <div className="admin-user-actions">
                  {user.status === 'blocked' ? (
                    <button className="admin-icon-button" type="button" disabled={busy} aria-label={`Unblock ${user.name}`} title="Unblock" onClick={() => onAction('unblock', user)}>
                      <RotateCcw size={18} aria-hidden="true" />
                    </button>
                  ) : (
                    <button className="admin-icon-button" type="button" disabled={busy} aria-label={`Block ${user.name}`} title="Block" onClick={() => onAction('block', user)}>
                      <Ban size={18} aria-hidden="true" />
                    </button>
                  )}
                  <button className="admin-icon-button" type="button" disabled={busy} aria-label={`Delete ${user.name}`} title="Delete" onClick={() => onAction('delete', user)}>
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function actionMessage(action, name, status) {
  if (action === 'delete') return `${name} was deleted.`
  if (action === 'block') return `${name} was blocked.`
  return status === 'pending' ? `${name} was unblocked and is pending instructor approval.` : `${name} was unblocked.`
}

export default function AdminUsers() {
  const dispatch = useDispatch()
  const notify = useContext(AdminNotificationContext)
  const load = useSelector((state) => state.admin.users)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(() => ({ ...initialFilters }))
  const [revision, setRevision] = useState(0)
  const [confirmation, setConfirmation] = useState(null)
  const [busy, setBusy] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const searchInput = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = search.trim()
      setFilters((previous) => previous.search === value ? previous : { ...previous, search: value, page: 1 })
    }, 350)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const request = dispatch(loadAdminUsers(filters))
    return () => request.abort()
  }, [dispatch, filters, revision])

  function changeFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value, search: search.trim(), page: 1 }))
  }

  async function perform(action, user) {
    setBusy(true)
    setDialogError('')
    const task = action === 'delete' ? deleteAdminUser(user.id) : updateAdminUserStatus({ id: user.id, action })

    try {
      const result = await dispatch(task).unwrap()
      setConfirmation(null)
      notify(actionMessage(action, user.name, result?.status))
      setRevision((previous) => previous + 1)
    } catch (error) {
      const message = error.status >= 400 && error.status < 500 ? error.message : 'Could not update this account. Try again.'
      if (confirmation) setDialogError(message)
      else notify(message, true)
    } finally {
      setBusy(false)
    }
  }

  function chooseAction(action, user) {
    if (action === 'unblock') {
      perform(action, user)
    } else {
      setDialogError('')
      setConfirmation({ action, user })
    }
  }

  const status = load.query === filters ? load.status : 'idle'
  const deleting = confirmation?.action === 'delete'

  return (
    <>
      <header className="admin-page-heading"><h1>Users</h1></header>
      <section className="admin-panel" aria-label="Manage users">
        <div className="admin-user-filters">
          <input ref={searchInput} type="search" aria-label="Search by name or email" placeholder="Search by name or email" maxLength={100} value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Role" value={filters.role} onChange={(event) => changeFilter('role', event.target.value)}>
            <option value="">All roles</option>
            <option value="student">Students</option>
            <option value="instructor">Instructors</option>
            <option value="admin">Admins</option>
          </select>
          <select aria-label="Status" value={filters.status} onChange={(event) => changeFilter('status', event.target.value)}>
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
        <AdminDataState status={status} data={load.data} error={load.error} label="users" onRetry={() => setRevision((previous) => previous + 1)}>
          {(data) => data.users.length ? (
            <>
              <UserTable users={data.users} busy={busy} onAction={chooseAction} onDetails={setSelectedUser} />
              <AdminPagination page={data.page} lastPage={data.last_page} onChange={(page) => setFilters((previous) => ({ ...previous, page }))} />
            </>
          ) : <p className="admin-users-empty">No users match these filters.</p>}
        </AdminDataState>
      </section>
      {selectedUser && <UserDetails user={selectedUser} fallbackFocus={searchInput} onClose={() => setSelectedUser(null)} />}
      {confirmation && (
        <AdminConfirmDialog
          title={deleting ? 'Delete this user?' : 'Block this user?'}
          text={deleting
            ? `${confirmation.user.name} and their progress will be removed. This cannot be undone.`
            : `${confirmation.user.name} will be signed out and blocked from signing in.`}
          action={deleting ? 'Delete user' : 'Block user'}
          busy={busy}
          error={dialogError}
          onConfirm={() => perform(confirmation.action, confirmation.user)}
          onClose={() => setConfirmation(null)}
        />
      )}
    </>
  )
}
