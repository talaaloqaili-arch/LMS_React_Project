import { BookOpen, CircleUserRound, ClipboardCheck, LayoutDashboard, Menu, MessagesSquare, Users, X } from 'lucide-react'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import LogoutButton from '../auth/LogoutButton'
import Logo from '../components/Logo'
import { accountOf } from '../utils/constants'
import { sceneOf } from '../utils/scenes'

const LINKS = [
  ['/instructor', 'Dashboard', LayoutDashboard],
  ['/instructor/courses', 'Courses', BookOpen],
  ['/instructor/students', 'Students', Users],
  ['/instructor/grading', 'Grading', ClipboardCheck],
  ['/instructor/questions', 'Questions', MessagesSquare],
  ['/instructor/account', 'My account', CircleUserRound],
]

// The frame of every instructor page: the side menu, and the page inside <Outlet />
export default function InstructorLayout() {
  const [menuOpen, setMenuOpen] = useState(false) // only on the phone
  const user = useSelector((state) => state.auth.user)
  const { pathname } = useLocation()

  return (
    <div className="app instructor-shell" data-scene={sceneOf(pathname)}>
      <header className="app-mobile-bar">
        <Logo light />
        <button
          className="icon-btn menu-btn"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="instructor-sidebar"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>
      <aside id="instructor-sidebar" className={`sidebar${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)}>
        <Logo light />
        <nav aria-label="Instructor navigation">
          {LINKS.map(([path, title, Icon]) => (
            // "end": the dashboard link is red only on its own page
            <NavLink key={path} to={path} end={path === '/instructor'}><Icon size={19} aria-hidden="true" /> {title}</NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <Link className="sidebar-account" to={accountOf(user)} title="My account"><b>{user.name}</b><span>{user.role}</span></Link>
          <LogoutButton className="icon-btn" />
        </div>
      </aside>
      <main className="app-main"><Outlet /></main>
    </div>
  )
}
