import { LogOut } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { sessionClosed } from './authSlice.js'

// Works in every layout: <LogoutButton className="icon-btn" />
export default function LogoutButton({ className, children = <LogOut size={18} aria-hidden="true" /> }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)

  const logout = async () => {
    // If the server does not answer, the user still leaves
    await api.post('/logout').catch(() => {})
    dispatch(sessionClosed())
    navigate(user.role === 'admin' ? '/admin/login' : '/login', { replace: true })
  }

  return <button type="button" className={className} onClick={logout} aria-label="Log out" title="Log out">{children}</button>
}
