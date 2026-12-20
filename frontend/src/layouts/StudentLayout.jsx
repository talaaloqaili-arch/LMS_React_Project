import { BookOpen, ChartNoAxesCombined, CircleUserRound, LayoutDashboard, Menu, Store, Trophy, X } from 'lucide-react'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import LogoutButton from '../auth/LogoutButton'
import Logo from '../components/Logo'
import { accountOf, homeOf } from '../utils/constants'
import { sceneOf } from '../utils/scenes'

const STUDENT_LINKS = [
  ['/my-courses', 'My courses', BookOpen],
  ['/progress', 'Progress', ChartNoAxesCombined],
  ['/achievements', 'Achievements', Trophy],
  ['/account', 'My account', CircleUserRound],
]

// The side menu of the learner. Guests see it too, on the catalog and the course pages.
export default function StudentLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useSelector((state) => state.auth.user)
  const { pathname } = useLocation()

  const links = [['/courses', 'All courses', Store]]
  if (user?.role === 'student') links.push(...STUDENT_LINKS)
  else if (user) links.push([homeOf(user), 'My space', LayoutDashboard])

  return (
    <div className="app" data-scene={sceneOf(pathname)}>
      <header className="app-mobile-bar">
        <Logo light />
        <button
          className="icon-btn menu-btn"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="student-sidebar"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>
      <aside id="student-sidebar" className={`sidebar${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)}>
        <Logo light />
        <nav aria-label="Main">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to}><Icon size={19} aria-hidden="true" /> {label}</NavLink>
          ))}
        </nav>
        {user ? (
          <div className="sidebar-user">
            <Link className="sidebar-account" to={accountOf(user)} title="My account"><b>{user.name}</b><span>{user.role}</span></Link>
            <LogoutButton className="icon-btn" />
          </div>
        ) : (
          <div className="sidebar-guest">
            <Link className="btn btn-primary" to="/register">Create account</Link>
            <Link className="btn btn-ghost" to="/login">Log in</Link>
          </div>
        )}
      </aside>
      <div className="app-main"><Outlet /></div>
    </div>
  )
}
