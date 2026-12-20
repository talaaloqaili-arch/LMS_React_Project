import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import PageState from '../components/PageState.jsx'
import { sessionClosed, sessionOpened } from './authSlice.js'
import { refreshSession } from './session.js'

// Runs once when the website opens. If the cookie is still good, the user comes back without a login.
export default function SessionGate({ children }) {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const ready = useSelector((state) => state.auth.ready)

  useEffect(() => {
    refreshSession()
      .then((session) => dispatch(sessionOpened(session)))
      .catch(() => dispatch(sessionClosed()))
  }, [dispatch])

  // The landing page is for everybody, so it does not wait
  if (!ready && pathname !== '/') return <div className="floor-site"><PageState /></div>
  return children
}
