import { useSelector } from 'react-redux'
import LogoutButton from '../../auth/LogoutButton'

export default function StudentLogout({ className = 'btn btn-ghost' }) {
  const role = useSelector((state) => state.auth.user?.role)
  return role === 'student' ? <LogoutButton className={className}>Log out</LogoutButton> : null
}
