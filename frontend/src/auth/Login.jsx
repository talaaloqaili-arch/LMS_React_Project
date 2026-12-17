import { Link, useLocation } from 'react-router-dom'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'
import { login } from './authSlice.js'
import AuthShell from './AuthShell.jsx'

// After the login, GuestOnly moves the user to his first page
export default function Login() {
  const { state } = useLocation()
  const { submit, input, message, busy } = useForm(login, { email: '', password: '' })

  return (
    <AuthShell title="Log in" text="Pick up your training where you left it.">
      <form onSubmit={submit}>
        {state?.notice && !message && <p className="form-notice" role="status">{state.notice}</p>}
        {message && <p className="form-error" role="alert">{message}</p>}
        <Field label="Email" type="email" autoComplete="email" required {...input('email')} />
        <Field label="Password" type="password" autoComplete="current-password" required {...input('password')} />
        <p className="forgot"><Link to="/forgot-password">Forgot your password?</Link></p>
        <button className="btn btn-primary btn-big" disabled={busy}>Log in</button>
      </form>
      <p>New here? <Link to="/register" state={state}>Create an account</Link></p>
    </AuthShell>
  )
}
