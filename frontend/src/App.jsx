import { Provider } from 'react-redux'
import { Navigate, Route, Routes } from 'react-router-dom'
import AdminRoutes from './admin/AdminRoutes'
import { store as adminStore } from './admin/store'
import ForgotPassword from './auth/ForgotPassword'
import GuestOnly from './auth/GuestOnly'
import Login from './auth/Login'
import Register from './auth/Register'
import RequireRole from './auth/RequireRole'
import ResetPassword from './auth/ResetPassword'
import RoleHome from './auth/RoleHome'
import SessionGate from './auth/SessionGate'
import Waiting from './auth/Waiting'
import CourseEditor from './instructor/CourcesEditor'
import InstructorDashboard from './instructor/InstructorDashboard'
import InstructorLayout from './instructor/InstructorLayout'
import Students from './instructor/Students'
import TeachingCourses from './instructor/TeachingCources'
import InstructorProfile from './pages/public/landing/InstructorProfile'
import CourseList from './pages/student/CourseList'
import './styles/site.css'
import Grading from './instructor/Grading'
  import PublicLayout from './layouts/PublicLayout'
  import Landing from './pages/public/Landing'
export default function App({ initialCatalog }) {
  return (
    // SessionGate brings the user back and protects the admin and instructor pages
    <SessionGate>
      <Routes>
        {/* Login and register */}
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/password-reset/:token" element={<ResetPassword />} />
        <Route path="/waiting" element={<Waiting />} />  <Route element={<PublicLayout />}>
   <Route path="/" element={<Landing />} />  </Route>  
        {/* Public pages */}
        <Route path="/courses" element={<CourseList initialCatalog={initialCatalog} />} />
        <Route path="/instructors/:id" element={<InstructorProfile />} />

        {/* Student pages. RoleHome is temporary, until the real "my courses" page is ready */}
        <Route element={<RequireRole roles={['student']} />}>
          <Route path="/my-courses" element={<RoleHome />} />
        </Route>

        {/* Instructor pages */}
        <Route path="/instructor" element={<InstructorLayout />}>
          <Route index element={<InstructorDashboard />} />
          <Route path="courses" element={<TeachingCourses />} />
          <Route path="courses/new" element={<CourseEditor />} />
          <Route path="courses/:id" element={<CourseEditor />} />
          <Route path="students" element={<Students />} />
           <Route path="grading" element={<Grading />} /> 
        </Route>

        {/* Admin pages, with their own store. Any unknown address goes to the home of the user */}
        <Route path="*" element={
          <Provider store={adminStore}>
            <AdminRoutes fallback={<Navigate to="/instructor" replace />} />
          </Provider>
        } />
      </Routes>
    </SessionGate>
  )
}
