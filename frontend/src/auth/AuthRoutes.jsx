import { Route, Routes } from 'react-router-dom'
import '../styles/site.css'
import ForgotPassword from './ForgotPassword.jsx'
import GuestOnly from './GuestOnly.jsx'
import Login from './Login.jsx'
import Register from './Register.jsx'
import RequireRole from './RequireRole.jsx'
import ResetPassword from './ResetPassword.jsx'
import RoleHome from './RoleHome.jsx'
import Waiting from './Waiting.jsx'

// The login and register pages. Every other address goes to the fallback (App.jsx).
export default function AuthRoutes({ fallback }) {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route path="password-reset/:token" element={<ResetPassword />} />
      <Route path="waiting" element={<Waiting />} />

      {/* Temporary. Delete it when the student page "my-courses" is in App.jsx */}
      <Route element={<RequireRole roles={['student']} />}>
        <Route path="my-courses" element={<RoleHome />} />
      </Route>

      <Route path="*" element={fallback} />
    </Routes>
  )
}
export default AuthRoutes;
