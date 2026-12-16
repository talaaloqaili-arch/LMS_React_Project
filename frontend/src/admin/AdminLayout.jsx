import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { NavLink, Outlet } from 'react-router-dom'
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
  const user = useSelector((state) => state.admin.session.user)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const main = useRef(null)

  useEffect(() => {
    const desktop = window.matchMedia('(width > 960px)')
    function closeOnDesktop({ matches }) {
      if (matches) setMenuOpen(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  function followLink() {
    if (!menuOpen) return
    setMenuOpen(false)
    window.requestAnimationFrame(() => main.current?.focus())
  }

  function dismissMenu(event) {
    if (menuOpen && event.key === 'Escape') {
      setMenuOpen(false)
      menuButton.current.focus()
    }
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
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>

      <aside id="admin-sidebar" className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Brand />
        <nav aria-label="Admin navigation">
          {pages.map(({ path, title, icon: Icon }) => (
            <NavLink key={path} to={path} end onClick={followLink}>
              <Icon size={20} aria-hidden="true" />
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="admin-account">
          <span className="admin-avatar" aria-hidden="true">{initialsOf(user.name)}</span>
          <div>
            <strong>{user.name}</strong>
            <span>Admin</span>
          </div>
        </div>
      </aside>

      <main ref={main} className="admin-main" inert={menuOpen} tabIndex={-1}><Outlet /></main>
    </div>
  )
}
