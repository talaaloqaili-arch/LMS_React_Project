import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'
import AuthShell from './AuthShell.jsx'

// The link in the email opens this page: /password-reset/TOKEN?email=...
export default function ResetPassword() {
  const { token } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { submit, input, message, busy } = useForm({
    token, email: params.get('email') ?? '', password: '', password_confirmation: '',
  }, async (form) => {
    await api.post('/reset-password', form)
    navigate('/login', { replace: true, state: { notice: 'Your password is changed. Log in with the new one.' } })
  })

  return (
    <AuthShell title="Choose a new password" text="You will log in again on all your devices.">
      <form onSubmit={submit}>
        {message && <p className="form-error" role="alert">{message}</p>}
        <Field label="Email" type="email" autoComplete="email" required {...input('email')} />
        <Field label="New password" type="password" autoComplete="new-password" required minLength="8" hint="8 characters or more" {...input('password')} />
        <Field label="Repeat password" type="password" autoComplete="new-password" required {...input('password_confirmation')} />
        <button className="btn btn-primary btn-big" disabled={busy}>Save the new password</button>
      </form>
      <p><Link to="/forgot-password">Send me another link</Link></p>
    </AuthShell>
  )
}
