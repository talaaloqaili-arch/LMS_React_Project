import { GraduationCap, Hourglass, Presentation } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, clearSession, readApiError, requireJson, requireUser } from '../api/client.js'
import AuthField from './AuthField.jsx'
import AuthShell from './AuthShell.jsx'
import { logIn, logOut } from './authSlice.js'

const roles = [
  { value: 'student', title: 'I want to learn', text: 'Join courses, take tests and collect badges.', Icon: GraduationCap },
  { value: 'instructor', title: 'I want to teach', text: 'Create courses after an admin approves you.', Icon: Presentation },
]

function useApiForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(event, action) {
    event.preventDefault()
    if (busy) return
    const data = Object.fromEntries(new FormData(event.currentTarget))
    if ('password_confirmation' in data && data.password !== data.password_confirmation) {
      setError({ errors: { password_confirmation: 'Enter the same password in both fields.' } })
      return
    }
    setBusy(true)
    setError(null)
    try {
      await action(data)
    } catch (failure) {
      setError(readApiError(failure))
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, submit }
}

function FormError({ error }) {
  return error?.message && !Object.keys(error.errors ?? {}).length
    ? <p className="floor-auth-error" role="alert">{error.message}</p>
    : null
}

function NewPasswordFields({ error }) {
  return (
    <div className="floor-auth-field-row">
      <AuthField label="Password" type="password" name="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" required error={error?.errors?.password} />
      <AuthField label="Repeat password" type="password" name="password_confirmation" autoComplete="new-password" required error={error?.errors?.password_confirmation} />
    </div>
  )
}

export function Login() {
  const dispatch = useDispatch()
  const { state } = useLocation()
  const { operation, error } = useSelector((state) => state.auth)
  const busy = operation === 'login'

  function submit(event) {
    event.preventDefault()
    dispatch(logIn(Object.fromEntries(new FormData(event.currentTarget))))
  }

  return (
    <AuthShell title="Log in" text="Pick up your training where you left it.">
      {state?.notice && <p className="floor-auth-notice" role="status">{state.notice}</p>}
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <FormError error={error} />
          <AuthField label="Email" type="email" name="email" autoComplete="email" defaultValue={state?.email} required error={error?.errors.email} />
          <AuthField label="Password" type="password" name="password" autoComplete="current-password" required error={error?.errors.password} />
          <Link className="floor-auth-recovery" to="/forgot-password">Forgot password?</Link>
          <button className="floor-auth-button" type="submit">{busy ? 'Logging in…' : 'Log in'}</button>
        </fieldset>
      </form>
      {error?.status === 403 && <p className="floor-auth-muted">If you applied to teach, <Link to="/waiting">read about instructor approval</Link>. For other account restrictions, contact your administrator.</p>}
      <p>New here? <Link to="/register" state={{ from: state?.from }}>Create an account</Link></p>
    </AuthShell>
  )
}

export function Register() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role') === 'instructor' ? 'instructor' : 'student')
  const { busy, error, submit } = useApiForm()

  async function register(data) {
    const response = await api.post('/register', data, { session: 'public' })
    const user = requireUser(requireJson(response).user)
    if (response.status !== 201) throw new Error('Unexpected registration response.')
    if (user.role === 'instructor' && user.status === 'pending') {
      navigate('/waiting', { replace: true, state: { email: user.email, registered: true } })
    } else {
      navigate('/login', { replace: true, state: { email: user.email, from: state?.from, notice: 'Account created. Log in to continue.' } })
    }
  }

  return (
    <AuthShell title="Create your account" text="First, tell us why you are here.">
      <form onSubmit={(event) => submit(event, register)}>
        <fieldset disabled={busy}>
          <div className="floor-auth-roles" role="group" aria-label="Account type">
            {roles.map(({ value, title, text, Icon }) => (
              <label key={value}>
                <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
                <Icon size={24} aria-hidden="true" />
                <strong>{title}</strong>
                <small>{text}</small>
              </label>
            ))}
          </div>
          <FormError error={error} />
          {error?.errors?.role && <p className="floor-auth-error" role="alert">{error.errors.role}</p>}
          <AuthField label="Full name" name="name" autoComplete="name" maxLength={255} required error={error?.errors?.name} />
          <AuthField label="Email" type="email" name="email" autoComplete="email" maxLength={255} required error={error?.errors?.email} />
          <NewPasswordFields error={error} />
          <button className="floor-auth-button" type="submit">{busy ? 'Submitting…' : role === 'instructor' ? 'Send my request' : 'Create account'}</button>
        </fieldset>
      </form>
      <p>Already have an account? <Link to="/login" state={{ from: state?.from }}>Log in</Link></p>
    </AuthShell>
  )
}

export function Waiting() {
  const { state } = useLocation()
  return (
    <AuthShell
      title={state?.registered ? 'Your request is awaiting approval' : 'Instructor approval'}
      text="An administrator reviews instructor registrations before instructors can log in."
    >
      <div className="floor-auth-notice">
        <Hourglass size={22} aria-hidden="true" />
        <p>Try logging in once your account has been approved. Contact your administrator if you need an update.</p>
      </div>
      <Link className="floor-auth-button" to="/login" state={{ email: state?.email }}>Back to login</Link>
    </AuthShell>
  )
}

export function ForgotPassword() {
  const [status, setStatus] = useState('')
  const { busy, error, submit } = useApiForm()
  return (
    <AuthShell title="Forgot your password?" text="Enter the email address you use for Floor Ready.">
      <form onSubmit={(event) => submit(event, async (data) => {
        setStatus('')
        const response = await api.post('/forgot-password', data, { session: 'public' })
        setStatus(requireJson(response).status)
      })}>
        <fieldset disabled={busy}>
          <FormError error={error} />
          <AuthField label="Email" type="email" name="email" autoComplete="email" required error={error?.errors?.email} />
          <button className="floor-auth-button" type="submit">{busy ? 'Sending…' : 'Send reset link'}</button>
        </fieldset>
      </form>
      {status && <p className="floor-auth-notice" role="status">{status}</p>}
      <p><Link to="/login">Back to login</Link></p>
    </AuthShell>
  )
}

export function ResetPassword() {
  const navigate = useNavigate()
  const { token } = useParams()
  const [params] = useSearchParams()
  const { busy, error, submit } = useApiForm()

  async function reset(data) {
    requireJson(await api.post('/reset-password', { ...data, token }, { session: 'public' }))
    clearSession()
    navigate('/login', { replace: true, state: { email: data.email, notice: 'Password reset. Log in with your new password.' } })
  }

  return (
    <AuthShell title="Reset your password" text="Choose a new password for your account.">
      {token ? (
        <form onSubmit={(event) => submit(event, reset)}>
          <fieldset disabled={busy}>
            <FormError error={error} />
            <AuthField label="Email" type="email" name="email" autoComplete="email" defaultValue={params.get('email') ?? ''} required error={error?.errors?.email} />
            <NewPasswordFields error={error} />
            <button className="floor-auth-button" type="submit">{busy ? 'Resetting…' : 'Reset password'}</button>
          </fieldset>
        </form>
      ) : <p className="floor-auth-error" role="alert">Open the reset link from your email or request a new one.</p>}
      <p><Link to="/forgot-password">Request a new reset link</Link></p>
    </AuthShell>
  )
}

export function Account() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, operation, error: authError } = useSelector((state) => state.auth)
  const { busy, error, submit } = useApiForm()
  const [verification, setVerification] = useState('')
  const [sending, setSending] = useState(false)

  async function sendVerification() {
    setSending(true)
    setVerification('')
    try {
      const data = requireJson(await api.post('/email/verification-notification', {}))
      setVerification(data.status === 'already-verified' ? 'Your email is already verified.' : 'Verification email sent.')
    } catch (failure) {
      setVerification(readApiError(failure).message)
    } finally {
      setSending(false)
    }
  }

  async function changePassword(data) {
    const response = await api.put('/password', data)
    if (response.status !== 204) throw new Error('Unexpected password change response.')
    clearSession()
    navigate('/login', { replace: true, state: { notice: 'Password changed. Log in with your new password.' } })
  }

  async function logout() {
    if (await dispatch(logOut())) navigate('/login', { replace: true })
  }

  return (
    <AuthShell title="Your account" text={user.name + ' · ' + user.email}>
      <div className="floor-auth-actions">
        {user.role === 'admin' && <Link className="floor-auth-button" to="/admin">Admin dashboard</Link>}
        {user.role === 'instructor' && <Link className="floor-auth-button" to="/insights">Insights</Link>}
        <button className="floor-auth-button floor-auth-secondary" onClick={logout} disabled={Boolean(operation) || busy}>{operation === 'logout' ? 'Logging out…' : 'Log out'}</button>
      </div>
      <FormError error={authError} />
      {!user.email_verified_at && (
        <section className="floor-auth-section">
          <h2>Verify email</h2>
          <p className="floor-auth-muted">Open the signed link in your verification email.</p>
          <button className="floor-auth-button floor-auth-secondary" onClick={sendVerification} disabled={sending || Boolean(operation)}>{sending ? 'Sending…' : 'Resend verification email'}</button>
          {verification && <p role="status">{verification}</p>}
        </section>
      )}
      <section className="floor-auth-section">
        <h2>Change password</h2>
        <form onSubmit={(event) => submit(event, changePassword)}>
          <fieldset disabled={busy || Boolean(operation)}>
            <FormError error={error} />
            <AuthField label="Current password" type="password" name="current_password" autoComplete="current-password" required error={error?.errors?.current_password} />
            <NewPasswordFields error={error} />
            <button className="floor-auth-button" type="submit">{busy ? 'Saving…' : 'Change password'}</button>
          </fieldset>
        </form>
      </section>
    </AuthShell>
  )
}
