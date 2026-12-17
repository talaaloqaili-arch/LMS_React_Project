import { BookOpen, GraduationCap, LayoutDashboard, Menu, Users, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

export default function InstructorLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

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
        </nav>
      </aside>
      <main className="app-main"><Outlet /></main>
    </div>
  )
}
