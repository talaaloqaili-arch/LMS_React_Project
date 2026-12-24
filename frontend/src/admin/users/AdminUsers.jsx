import { Ban, RotateCcw, Trash2, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import Field from '../../components/Field.jsx'
import Pagination from '../../components/Pagination.jsx'
import { useData } from '../../store/useData.js'
import { formatDate, roleLabel, toQuery } from '../../utils/format.js'
import { useForm, useTitle } from '../../utils/hooks.js'
import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx'
import AdminDialog from '../components/AdminDialog.jsx'
import AdminError from '../components/AdminError.jsx'
import AdminLoading from '../components/AdminLoading.jsx'
import Toast from '../components/Toast.jsx'

const noFilters = { search: '', role: '', status: '', page: 1 }

// All the accounts. The admin adds employees, and can search, filter, block, unblock and delete.
export default function AdminUsers() {
  useTitle('Employees')
  const [search, setSearch] = useState('') // what the admin is typing
  const [filters, setFilters] = useState(noFilters) // what we ask the backend for
  const { data, loading, error, reload, refresh } = useData(`/admin/users?${toQuery(filters)}`)

  const [opened, setOpened] = useState(null) // the user in the details dialog
  const [question, setQuestion] = useState(null) // the "are you sure" dialog: { action, user }
  const [busy, setBusy] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [toast, setToast] = useState(null)
  const [adding, setAdding] = useState(false)

  const changeFilters = (changes) => setFilters((old) => ({ ...old, page: 1, ...changes }))

  // Waits until the admin stops typing, so it does not send a request for every letter
  useEffect(() => {
    if (search.trim() === filters.search) return
    const timer = setTimeout(() => setFilters((old) => ({ ...old, page: 1, search: search.trim() })), 350)
    return () => clearTimeout(timer)
  }, [search, filters.search])

  const run = async (action, user) => {
    setBusy(true)
    setDialogError('')
    try {
      if (action === 'delete') await api.delete(`/admin/users/${user.id}`)
      else await api.patch(`/admin/users/${user.id}/status`, { action })
      setQuestion(null)
      setToast({ text: `${user.name} was ${action === 'delete' ? 'deleted' : `${action}ed`}.` })
      refresh()
    } catch (requestError) {
      // Unblock has no dialog, so its error shows in the corner
      if (action === 'unblock') setToast({ text: requestError.message, isError: true })
      else setDialogError(requestError.message)
    }
    setBusy(false)
  }

  // Unblock works directly. Block and delete ask first.
  const choose = (action, user) => {
    setDialogError('')
    if (action === 'unblock') run(action, user)
    else setQuestion({ action, user })
  }

  const deleting = question?.action === 'delete'

  return (
    <>
      <header className="admin-page-heading">
        <h1>Employees</h1>
        <button type="button" className="admin-button admin-heading-button" onClick={() => setAdding(true)}>
          <UserPlus size={18} aria-hidden="true" /> Add employee
        </button>
      </header>
      <section className="admin-panel" aria-label="Manage accounts">
        <div className="admin-user-filters">
          <input type="search" aria-label="Search by name or email" placeholder="Search by name or email" maxLength={100} value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Role" value={filters.role} onChange={(event) => changeFilters({ role: event.target.value })}>
            <option value="">All roles</option>
            <option value="student">Employees</option>
            <option value="admin">Admins</option>
          </select>
          <select aria-label="Status" value={filters.status} onChange={(event) => changeFilters({ status: event.target.value })}>
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        {loading && <AdminLoading />}
        {error && <AdminError error={error} reload={reload} />}
        {data?.users.length === 0 && <p className="admin-users-empty">No users match these filters.</p>}
        {data?.users.length > 0 && (
          <>
            <UserTable users={data.users} busy={busy} onAction={choose} onDetails={setOpened} />
            <Pagination page={data.page} lastPage={data.last_page} onChange={(page) => changeFilters({ page })} />
          </>
        )}
      </section>

      {adding && (
        <AddEmployee
          onClose={() => setAdding(false)}
          onAdded={(user) => {
            setAdding(false)
            setToast({ text: `${user.name} can sign in now with the password you chose.` })
            refresh()
          }}
        />
      )}
      {opened && <UserDetails user={opened} onClose={() => setOpened(null)} />}
      {question && (
        <AdminConfirmDialog
          title={deleting ? 'Delete this user?' : 'Block this user?'}
          text={deleting
            ? `${question.user.name} and their progress will be removed. This cannot be undone.`
            : `${question.user.name} will be signed out and blocked from signing in.`}
          action={deleting ? 'Delete user' : 'Block user'}
          busy={busy}
          error={dialogError}
          onConfirm={() => run(question.action, question.user)}
          onClose={() => setQuestion(null)}
        />
      )}
      <Toast message={toast} setMessage={setToast} />
    </>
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
              <td>{roleLabel(user.role)}</td>
              <td><UserStatus status={user.status} /></td>
              <td>{formatDate(user.created_at)}</td>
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

// There is no sign up page: the admin makes the account and gives the employee the first password.
// The employee can change it later from My account.
function AddEmployee({ onClose, onAdded }) {
  const { input, submit, busy, message } = useForm({ name: '', email: '', password: '', role: 'student' }, async (form) => {
    const { data } = await api.post('/admin/users', form)
    onAdded(data)
  })

  return (
    <AdminDialog title="Add employee" onClose={onClose}>
      <form className="admin-add-employee" onSubmit={submit}>
        {message && <p className="admin-toast admin-toast-error" role="alert">{message}</p>}
        <Field label="Full name" required maxLength={255} autoComplete="off" {...input('name')} />
        <Field label="Work email" type="email" required maxLength={255} autoComplete="off" {...input('email')} />
        <Field label="First password" type="text" required minLength={8} autoComplete="new-password" hint="At least 8 characters. Give it to the employee." {...input('password')} />
        <Field label="Role" as="select" {...input('role')}>
          <option value="student">Employee: takes the courses</option>
          <option value="admin">Admin: manages the courses and the accounts</option>
        </Field>
        <div className="admin-confirm-actions">
          <button type="button" className="admin-button admin-button-secondary" disabled={busy} onClick={onClose}>Cancel</button>
          <button className="admin-button" disabled={busy}>{busy ? 'Adding…' : 'Add employee'}</button>
        </div>
      </form>
    </AdminDialog>
  )
}

function UserDetails({ user, onClose }) {
  return (
    <AdminDialog title="User details" onClose={onClose}>
      <dl className="admin-user-details">
        <div><dt>Full name</dt><dd>{user.name}</dd></div>
        <div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Role</dt><dd>{roleLabel(user.role)}</dd></div>
        <div><dt>Account status</dt><dd><UserStatus status={user.status} /></dd></div>
        <div><dt>Added on</dt><dd>{formatDate(user.created_at)}</dd></div>
        <div><dt>Account ID</dt><dd>{user.id}</dd></div>
      </dl>
    </AdminDialog>
  )
}

function UserStatus({ status }) {
  return <span className={`admin-status-badge admin-capitalize admin-status-${status}`}>{status}</span>
}
