import Logo from '../components/Logo.jsx'
import { useTitle } from '../utils/hooks.js'

// Two-column frame of the login and register pages. isAdmin gives it the look of the admin login.
export default function AuthShell({ title, text, isAdmin = false, children }) {
  useTitle(title)
  return (
    <div className={`floor-site auth ${isAdmin ? 'auth-admin' : ''}`}>
      <div className="auth-side" aria-hidden="true">
        <div className="hanger">
          <span className="hanger-hole" />
          <p>{isAdmin ? 'Admins only' : 'Staff entrance'}</p>
          <strong>{isAdmin ? 'The keys to the whole floor.' : 'Clock in, learn, be ready for the floor.'}</strong>
          <div className="barcode" />
        </div>
      </div>
      <main className="auth-form">
        <Logo />
        <h1>{title}</h1>
        <p className="muted">{text}</p>
        {children}
      </main>
    </div>
  )
}
