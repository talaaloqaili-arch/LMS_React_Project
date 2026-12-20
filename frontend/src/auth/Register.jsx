import { GraduationCap, Presentation } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api.js'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'
import { sessionOpened } from './authSlice.js'
import AuthShell from './AuthShell.jsx'

const ROLES = [
  ['student', 'I want to learn', 'Join courses, take tests and collect badges', GraduationCap],
  ['instructor', 'I want to teach', 'Create courses after an admin approves you', Presentation],
]

export default function Register() {
  const dispatch = useDispatch()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { form, change, submit, input, message, busy } = useForm({
    role: params.get('role') === 'instructor' ? 'instructor' : 'student',
    name: '', email: '', password: '', password_confirmation: '', headline: '', bio: '',
  }, async (values) => {
    await api.post('/register', values)

    // An instructor waits for the admin. A student logs in directly.
    if (values.role === 'instructor') return navigate('/waiting', { replace: true })
    const login = { email: values.email, password: values.password }
    const { data } = await api.post('/login', login, { headers: { 'X-Refresh-Cookie': '1' } })
    dispatch(sessionOpened(data))
  })
  const isInstructor = form.role === 'instructor'

  return (
    <AuthShell title="Create your account" text="First, tell us why you are here.">
      <form onSubmit={submit}>
        <div className="role-choice" role="radiogroup" aria-label="Account type">
          {ROLES.map(([role, title, text, Icon]) => (
            <label key={role} className={form.role === role ? 'on' : ''}>
              <input type="radio" name="role" value={role} checked={form.role === role} onChange={change} />
              <Icon size={24} aria-hidden="true" />
              <b>{title}</b>
              <small>{text}</small>
            </label>
          ))}
        </div>
        {message && <p className="form-error" role="alert">{message}</p>}
        <Field label="Full name" autoComplete="name" required maxLength="255" {...input('name')} />
        <Field label="Email" type="email" autoComplete="email" required {...input('email')} />
        {isInstructor && (
          <>
            <Field label="Current position" required maxLength="120" placeholder="Store manager, 8 years in fashion" {...input('headline')} />
            <Field label="What do you want to teach?" as="textarea" rows="3" maxLength="1000" {...input('bio')} />
          </>
        )}
        <div className="field-row">
          <Field label="Password" type="password" autoComplete="new-password" required minLength="8" hint="8 characters or more" {...input('password')} />
          <Field label="Repeat password" type="password" autoComplete="new-password" required {...input('password_confirmation')} />
        </div>
        <button className="btn btn-primary btn-big" disabled={busy}>{isInstructor ? 'Send my request' : 'Create account'}</button>
      </form>
      <p>Already have an account? <Link to="/login" state={state}>Log in</Link></p>
    </AuthShell>
  )
}
