import { ChevronUp, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { logOut } from '../auth/authSlice.js'
import { AdminNotifications } from './components/AdminNotifications.jsx'
import { initialsOf } from './format.js'

function Brand() {
  return (
    <span className="admin-brand">
      <svg width="32" height="32" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M6 4h20l10 10v18a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="var(--admin-primary)" />
        <circle cx="26.5" cy="13" r="2.6" fill="#fff" />
        <path d="M10 22.5l5.6 5.6L27 19.5" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Floor Ready
    </span>
  )
}

export default function AdminLayout({ pages }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, operation, error } = useSelector((state) => state.auth)
  const admin = user.role === 'admin'
  const visiblePages = admin ? pages : pages.filter((page) => page.path === '/insights')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const profile = useRef(null)
  const main = useRef(null)

  useEffect(() => {
    const desktop = window.matchMedia('(width > 960px)')
    function closeOnDesktop({ matches }) {
      if (matches) {
        setMenuOpen(false)
        profile.current.open = false
      }
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  function followLink() {
    profile.current.open = false
    if (!menuOpen) return
    setMenuOpen(false)
    window.requestAnimationFrame(() => main.current?.focus())
  }

  function dismissMenu(event) {
    if (menuOpen && !event.defaultPrevented && event.key === 'Escape') {
      setMenuOpen(false)
      menuButton.current.focus()
    }
  }

  function dismissProfile(event) {
    if (event.key === 'Escape' && profile.current.open) {
      event.preventDefault()
      profile.current.open = false
      profile.current.querySelector('summary').focus()
    }
  }

  async function logout() {
    if (await dispatch(logOut())) navigate('/login', { replace: true })
  }

  return (
    <div className="floor-admin admin-shell" onKeyDown={dismissMenu}>
      <header className="admin-mobile-bar">
        <Brand />
        <button
          ref={menuButton}
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          onClick={() => {
            profile.current.open = false
            setMenuOpen(!menuOpen)
          }}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>

      <aside id="admin-sidebar" className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Brand />
        <nav aria-label={admin ? 'Admin navigation' : 'Instructor navigation'}>
          {visiblePages.map(({ path, title, icon: Icon }) => (
            <NavLink key={path} to={path} end onClick={followLink}>
              <Icon size={20} aria-hidden="true" />
              {title}
            </NavLink>
          ))}
        </nav>
        <details
          ref={profile}
          className="admin-account"
          onKeyDown={dismissProfile}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
          }}
        >
          <summary>
            <span className="admin-avatar" aria-hidden="true">{initialsOf(user.name)}</span>
            <span className="admin-account-identity">
              <strong>{user.name}</strong>
              <span className="admin-capitalize">{user.role}</span>
            </span>
            <ChevronUp size={18} aria-hidden="true" />
          </summary>
          <div className="admin-account-menu">
            <strong>{user.name}</strong>
            <span>Account status <b className="admin-capitalize">{user.status}</b></span>
            <Link className="admin-account-action" to="/account" onClick={followLink}>Your account</Link>
            <button className="admin-account-action" type="button" aria-disabled={operation === 'logout'} onClick={logout}>
              {operation === 'logout' ? 'Logging out…' : 'Log out'}
            </button>
            <div role="alert">{error?.message}</div>
          </div>
        </details>
      </aside>

      <AdminNotifications>
        <main ref={main} className="admin-main" inert={menuOpen} tabIndex={-1}><Outlet /></main>
      </AdminNotifications>
    </div>
  )
}
