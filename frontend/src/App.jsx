import { Provider } from 'react-redux'
import { Navigate, Route, Routes } from 'react-router-dom'
import AdminRoutes from './admin/AdminRoutes'
import { store as adminStore } from './admin/store'
import AdminLogin from './auth/AdminLogin'
import ForgotPassword from './auth/ForgotPassword'
import GuestOnly from './auth/GuestOnly'
import Login from './auth/Login'
import Register from './auth/Register'
import RequireRole from './auth/RequireRole'
import ResetPassword from './auth/ResetPassword'
import SessionGate from './auth/SessionGate'
import Waiting from './auth/Waiting'
import CourseEditor from './instructor/CourcesEditor'
import InstructorDashboard from './instructor/InstructorDashboard'
import InstructorLayout from './instructor/InstructorLayout'
import Students from './instructor/Students'
import TeachingCourses from './instructor/TeachingCources'
import QuizEditor from './instructor/QuizEditor'
import InstructorProfile from './pages/public/landing/InstructorProfile'
import { CatalogPage } from './pages/student/CourseList'
import CourseDetails from './pages/student/CourseDetails'
import CoursePlayer from './pages/student/CoursePlayer'
import QuizLayout from './pages/student/quiz/QuizLayout'
import TakeQuiz from './pages/student/TakeQuiz'
import QuizHistory from './pages/student/QuizHistory'
import QuizResult from './pages/student/QuizResult'
import MyCourses from './pages/student/MyCourses'
import Progress from './pages/student/Progress'
import Achievements from './pages/student/Achievements'
import Payment from './pages/student/Payment'
import PaymentSuccess from './pages/student/PaymentSuccess'
import './styles/site.css'
import Grading from './instructor/Grading'
import Questions from './instructor/Questions.jsx'
import PublicLayout from './layouts/PublicLayout'
import Landing from './pages/public/Landing'
import StudentLayout from './layouts/StudentLayout'
import './styles/theme.css'

export default function App() {
  return (
    // SessionGate brings the user back and protects the admin and instructor pages
    <SessionGate>
      <Routes>
        {/* Login and register */}
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/password-reset/:token" element={<ResetPassword />} />
        <Route path="/waiting" element={<Waiting />} />

        {/* Landing page */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
        </Route>

        {/* Public pages */}
        <Route element={<StudentLayout />}>
          <Route path="/courses" element={<CatalogPage />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/instructors/:id" element={<InstructorProfile />} />
        </Route>

        {/* Student pages */}
        <Route element={<RequireRole roles={['student']} />}>
          <Route element={<StudentLayout />}>
            <Route path="/my-courses" element={<MyCourses />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/payment/:id" element={<Payment />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
          </Route>
          <Route path="/learn/:id" element={<CoursePlayer />} />
          <Route path="/quizzes/:quizId" element={<QuizLayout />}>
            <Route index element={<TakeQuiz />} />
            <Route path="attempts" element={<QuizHistory />} />
            <Route path="attempts/:attemptId" element={<QuizResult />} />
          </Route>
        </Route>

        {/* Instructor pages */}
        <Route path="/instructor" element={<InstructorLayout />}>
          <Route index element={<InstructorDashboard />} />
          <Route path="courses" element={<TeachingCourses />} />
          <Route path="courses/new" element={<CourseEditor />} />
          <Route path="courses/:id" element={<CourseEditor />} />
          <Route path="courses/:courseId/quiz" element={<QuizEditor key="new" />} />
          <Route path="courses/:courseId/quiz/:quizId" element={<QuizEditor key="edit" />} />
          <Route path="students" element={<Students />} />
           <Route path="grading" element={<Grading />} /> 
          <Route path="questions" element={<Questions />} />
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
