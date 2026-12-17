import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import PageState from '../components/PageState.jsx'
import { homeOf } from '../utils/constants.js'
import { restoreSession } from './authSlice.js'

// The routes of these pages are in src/admin, so they are protected here
const ADMIN_PAGES = /^\/(admin|insights)(\/|$)/i

// Brings the user back before any page opens
export default function SessionGate({ children }) {
  const dispatch = useDispatch()
  const { pathname, search } = useLocation()
  const { user, ready } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  if (!ready) return <div className="floor-site"><PageState /></div>

  if (ADMIN_PAGES.test(pathname) && user?.role !== 'admin') {
    return <Navigate to={homeOf(user)} replace state={user ? null : { from: pathname + search }} />
  }
  return children
}
