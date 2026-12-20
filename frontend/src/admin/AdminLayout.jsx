import { ChartColumn, ChevronUp, CircleUserRound, FileChartColumn, LayoutDashboard, LogOut, Menu, Star, UserCheck, Users, X } from 'lucide-react'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import LogoutButton from '../auth/LogoutButton.jsx'
import { initialsOf } from '../utils/format.js'
import { sceneOf } from '../utils/scenes.js'
import './admin.css'

const LINKS = [
  ['/admin', 'Dashboard', LayoutDashboard],
  ['/admin/users', 'Users', Users],
  ['/admin/approvals', 'Instructor approvals', UserCheck],
  ['/admin/reviews', 'Reviews', Star],
  ['/admin/reports', 'Reports', FileChartColumn],
  ['/insights', 'Insights', ChartColumn],
  ['/admin/account', 'My account', CircleUserRound],
]

// The frame of every admin page: the side menu, and the page inside <Outlet />
export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false) // only on the phone
  const user = useSelector((state) => state.auth.user)
  const { pathname } = useLocation()

  return (
    <div className="floor-admin admin-shell" data-scene={sceneOf(pathname)}>
      <header className="admin-mobile-bar">
        <Brand />
        <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>

      <aside className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Brand />
        <nav aria-label="Admin navigation" onClick={() => setMenuOpen(false)}>
          {LINKS.map(([path, title, Icon]) => (
            <NavLink key={path} to={path} end><Icon size={20} aria-hidden="true" />{title}</NavLink>
          ))}
        </nav>

        {/* The key closes the account menu when another page opens */}
        <details key={pathname} className="admin-account">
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
            <LogoutButton className="admin-logout-button"><LogOut size={18} aria-hidden="true" />Log out</LogoutButton>
          </div>
        </details>
      </aside>

      <main className="admin-main"><Outlet /></main>
    </div>
  )
}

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
