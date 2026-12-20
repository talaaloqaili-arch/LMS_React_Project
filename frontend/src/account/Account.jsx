import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { sessionClosed, userChanged } from '../auth/authSlice.js'
import Field from '../components/Field.jsx'
import LoadError from '../components/LoadError.jsx'
import PageState from '../components/PageState.jsx'
import { useData } from '../store/useData.js'
import LearningHeader from '../pages/student/learning/LearningHeader.jsx'
import { useForm, useTitle } from '../utils/hooks.js'
import './account.css'

// The personal page of every user: student, instructor and admin.
// The backend sends the numbers that fit the role.
export default function Account() {
  useTitle('My account')
  const role = useSelector((state) => state.auth.user.role)
  const { data, loading, error, reload, refresh } = useData('/profile')

  const content = (
    <>
      <AccountHeader role={role} />
      {loading && <PageState text="Loading your account" />}
      {error && <LoadError error={error} reload={reload} />}
      {data && (
        <>
          <dl className="account-stats">
            {data.stats.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="account-forms">
            <DetailsForm user={data.user} onSaved={refresh} />
            <PasswordForm />
          </div>
        </>
      )}
    </>
  )

  // The student pages have their own frame, so the header looks like the other student pages
  if (role === 'student') return <main className="container page student-learning-page account">{content}</main>
  return <div className="account">{content}</div>
}

// The same header as the other pages of each role
function AccountHeader({ role }) {
  if (role === 'student') return <LearningHeader title="My account" />
  if (role === 'admin') return <header className="admin-page-heading"><h1>My account</h1></header>
  return (
    <header className="page-header">
      <div>
        <h1>My account</h1>
        <p>Your details and your password.</p>
      </div>
    </header>
  )
}

function DetailsForm({ user, onSaved }) {
  const dispatch = useDispatch()
  const isInstructor = user.role === 'instructor'
  const startValues = { name: user.name }
  if (isInstructor) Object.assign(startValues, { headline: user.headline ?? '', bio: user.bio ?? '' })

  const { input, submit, message, busy, saved } = useForm(startValues, async (form) => {
    const { data } = await api.patch('/profile', form)
    dispatch(userChanged(data.user)) // the side menu shows the new name
    onSaved()
  })

  return (
    <form className="account-card" onSubmit={submit}>
      <h2>My details</h2>
      {message && <p className="form-error" role="alert">{message}</p>}
      {saved && <p className="account-saved" role="status">Your details are saved</p>}
      <Field label="Full name" autoComplete="name" required maxLength="255" {...input('name')} />
      <Field label="Email" type="email" value={user.email} disabled hint="You log in with this email, so it does not change" />
      {isInstructor && (
        <>
          <Field label="Current position" required maxLength="120" {...input('headline')} />
          <Field label="About me" as="textarea" rows="4" maxLength="1000" hint="Students see it on your public page" {...input('bio')} />
        </>
      )}
      <div className="account-actions">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
        {isInstructor && <Link className="btn btn-ghost" to={`/instructors/${user.id}`}>See my public page</Link>}
      </div>
    </form>
  )
}

function PasswordForm() {
  const dispatch = useDispatch()
  const { input, submit, message, busy } = useForm({ current_password: '', password: '', password_confirmation: '' }, async (form) => {
    await api.put('/password', form)
    dispatch(sessionClosed()) // the backend closed every login of this user, so the login page opens
  })

  return (
    <form className="account-card" onSubmit={submit}>
      <h2>Change password</h2>
      {message && <p className="form-error" role="alert">{message}</p>}
      <Field label="Current password" type="password" autoComplete="current-password" required {...input('current_password')} />
      <Field label="New password" type="password" autoComplete="new-password" required minLength="8" hint="8 characters or more" {...input('password')} />
      <Field label="Repeat the new password" type="password" autoComplete="new-password" required {...input('password_confirmation')} />
      <p className="account-note">After this, you log in again with the new password.</p>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
    </form>
  )
}
