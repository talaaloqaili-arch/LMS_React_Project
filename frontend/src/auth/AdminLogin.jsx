import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'
import { sessionOpened } from './authSlice.js'
import AuthShell from './AuthShell.jsx'

// The server accepts only admins here. After the login, GuestOnly opens the admin dashboard.
export default function AdminLogin() {
  const dispatch = useDispatch()
  const { submit, input, message, busy } = useForm({ email: '', password: '' }, async (form) => {
    const { data } = await api.post('/admin/login', form, { headers: { 'X-Refresh-Cookie': '1' } })
    dispatch(sessionOpened(data))
  })

  return (
    <AuthShell isAdmin title="Admin log in" text="This page is for the people who run the platform.">
      <form onSubmit={submit}>
        {message && <p className="form-error" role="alert">{message}</p>}
        <Field label="Email" type="email" autoComplete="email" required {...input('email')} />
        <Field label="Password" type="password" autoComplete="current-password" required {...input('password')} />
        <p className="forgot"><Link to="/forgot-password">Forgot your password?</Link></p>
        <button className="btn btn-primary btn-big" disabled={busy}>Log in as admin</button>
      </form>
      <p>Learner or instructor? <Link to="/login">Log in here</Link></p>
    </AuthShell>
  )
}
