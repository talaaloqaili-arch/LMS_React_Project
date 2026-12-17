import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import PageState from '../components/PageState.jsx'
import { homeOf } from '../utils/constants.js'
import { restoreSession } from './authSlice.js'

// The team keeps its routes in its own files, so the pages of each role are protected here
const PROTECTED = [
  [/^\/(admin|insights)(\/|$)/i, 'admin'],
  [/^\/instructor(\/|$)/i, 'instructor'],
]

// Brings the user back before any page opens
export default function SessionGate({ children }) {
  const dispatch = useDispatch()
  const { pathname, search } = useLocation()
  const { user, ready } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  // The landing page is for everybody, so it does not wait for the session
  if (!ready && pathname !== '/') return <div className="floor-site"><PageState /></div>

  const role = PROTECTED.find(([pages]) => pages.test(pathname))?.[1]
  if (role && user?.role !== role) {
    return <Navigate to={homeOf(user)} replace state={user ? null : { from: pathname + search }} />
  }
  return children
}
