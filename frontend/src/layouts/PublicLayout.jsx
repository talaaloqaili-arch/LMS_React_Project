import { useSelector } from 'react-redux'
import { Link, Outlet } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { homeOf } from '../utils/constants.js'

// The header floats over the landing page. The catalog loads its data when the browser opens /courses,
// so the link to it is <a> and not <Link>.
export default function PublicLayout() {
  const { user, ready } = useSelector((state) => state.auth)

  return (
    <>
      <header className="story-header">
        <Logo />
        <nav aria-label="Main">
          <a className="btn btn-white" href="/courses">Courses</a>
          {ready && (user ? (
            <Link className="btn btn-primary" to={homeOf(user)}>My space</Link>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link className="btn btn-primary" to="/register">Create account</Link>
            </>
          ))}
        </nav>
      </header>
      <Outlet />
    </>
  )
}
