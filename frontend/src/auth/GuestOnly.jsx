import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { homeOf } from '../utils/constants.js'

// Login and register are only for guests. After the login it opens the page that the user wanted.
export default function GuestOnly() {
  const user = useSelector((state) => state.auth.user)
  const from = useLocation().state?.from

  return user ? <Navigate to={from ?? homeOf(user)} replace /> : <Outlet />
}
