import "@fontsource-variable/archivo";
import { Navigate, Route, Routes } from 'react-router-dom'
import ForgotPassword from './auth/ForgotPassword.jsx'
import GuestOnly from './auth/GuestOnly.jsx'
import Login from './auth/Login.jsx'
import Register from './auth/Register.jsx'
import RequireRole from './auth/RequireRole.jsx'
import ResetPassword from './auth/ResetPassword.jsx'
import RoleHome from './auth/RoleHome.jsx'
import Waiting from './auth/Waiting.jsx'
import './styles/site.css'

// All the pages except the admin pages (they are in src/admin/AdminRoutes.jsx)
export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route path="password-reset/:token" element={<ResetPassword />} />
      <Route path="waiting" element={<Waiting />} />

      {/* Student pages: put them inside this route */}
      <Route element={<RequireRole roles={['student']} />}>
        <Route path="my-courses" element={<RoleHome />} />
      </Route>

      {/* Instructor pages: put them inside this route */}
      <Route element={<RequireRole roles={['instructor']} />}>
        <Route path="instructor" element={<RoleHome />} />
      </Route>

      {/* The landing page will open on "/" */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
