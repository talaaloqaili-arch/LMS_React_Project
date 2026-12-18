import { BookOpen, ClipboardCheck, GraduationCap, LayoutDashboard, Menu, MessagesSquare, Users, X } from 'lucide-react'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { NavLink, Outlet } from 'react-router-dom'
import LogoutButton from '../auth/LogoutButton'

export default function InstructorLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useSelector((state) => state.auth.user)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="app">
      <header className="app-mobile-bar">
        <NavLink className="logo logo-light" to="/instructor" onClick={closeMenu}>
          <GraduationCap size={24} aria-hidden="true" /> Floor Ready
        </NavLink>
        <button
          className="icon-btn menu-btn"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="instructor-sidebar"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>
      <aside id="instructor-sidebar" className={`sidebar${menuOpen ? ' open' : ''}`}>
        <NavLink className="logo logo-light" to="/instructor" onClick={closeMenu}>
          <GraduationCap size={24} aria-hidden="true" /> Floor Ready
        </NavLink>
        <nav aria-label="Instructor navigation">
          <NavLink to="/instructor" end className={({ isActive }) => isActive ? 'active' : ''} onClick={closeMenu}>
            <LayoutDashboard size={19} aria-hidden="true" /> Dashboard
          </NavLink>
          <NavLink to="/instructor/courses" className={({ isActive }) => isActive ? 'active' : ''} onClick={closeMenu}>
            <BookOpen size={19} aria-hidden="true" /> Courses
          </NavLink>
          <NavLink to="/instructor/students" className={({ isActive }) => isActive ? 'active' : ''} onClick={closeMenu}>
            <Users size={19} aria-hidden="true" /> Students
          </NavLink>
          <NavLink to="/instructor/grading" className={({ isActive }) => isActive ? 'active' : ''} onClick={closeMenu}>
            <ClipboardCheck size={19} aria-hidden="true" /> Grading
          </NavLink>
          <NavLink to="/instructor/questions" className={({ isActive }) => isActive ? 'active' : ''} onClick={closeMenu}>
            <MessagesSquare size={19} aria-hidden="true" /> Questions
          </NavLink>
        </nav>
        <div className="sidebar-user">
          <div><b>{user?.name}</b><span>{user?.role}</span></div>
          <LogoutButton className="icon-btn" />
        </div>
      </aside>
      <main className="app-main"><Outlet /></main>
    </div>
  )
}
