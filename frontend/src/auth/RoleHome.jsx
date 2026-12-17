import { UserCheck } from 'lucide-react'
import { useSelector } from 'react-redux'
import { useTitle } from '../utils/hooks.js'
import LogoutButton from './LogoutButton.jsx'

// A temporary first page. Delete it when the real student and instructor pages are ready.
export default function RoleHome() {
  const user = useSelector((state) => state.auth.user)
  useTitle('Welcome')
  return (
    <main className="floor-site page-state">
      <UserCheck size={40} aria-hidden="true" />
      <h1>Hello, {user.name.split(' ')[0]}</h1>
      <p>You are logged in as {user.role === 'instructor' ? 'an instructor' : 'a student'}. Your pages will open here.</p>
      <LogoutButton className="btn btn-ghost">Log out</LogoutButton>
    </main>
  )
}
