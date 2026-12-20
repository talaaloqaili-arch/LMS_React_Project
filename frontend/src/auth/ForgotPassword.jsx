import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'
import AuthShell from './AuthShell.jsx'

export default function ForgotPassword() {
  const [sent, setSent] = useState(false)
  const { submit, input, message, busy } = useForm({ email: '' }, async (form) => {
    await api.post('/forgot-password', form)
    setSent(true)
  })

  return (
    <AuthShell title="Forgot your password?" text="Write your email and we will send you a link to choose a new one.">
      <form onSubmit={submit}>
        {sent && <p className="form-notice" role="status">If this email has an account, the link is on its way. Check your inbox.</p>}
        {message && <p className="form-error" role="alert">{message}</p>}
        <Field label="Email" type="email" autoComplete="email" required {...input('email')} />
        <button className="btn btn-primary btn-big" disabled={busy}>{sent ? 'Send again' : 'Send the link'}</button>
      </form>
      <p><Link to="/login">Back to log in</Link></p>
    </AuthShell>
  )
}
