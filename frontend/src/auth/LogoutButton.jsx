import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { store } from '../store/index.js'
import { logout } from './authSlice.js'

// Works in every layout: <LogoutButton className="..." />
// It uses the store directly because the admin pages have another store.
export default function LogoutButton({ className, children = <LogOut size={18} aria-hidden="true" /> }) {
  const navigate = useNavigate()

  const signOut = async () => {
    const isAdmin = store.getState().auth.user?.role === 'admin'
    await store.dispatch(logout())
    navigate(isAdmin ? '/admin/login' : '/login', { replace: true })
  }

  return <button type="button" className={className} onClick={signOut} aria-label="Log out" title="Log out">{children}</button>
}
