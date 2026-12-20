import { Navigate, Route, Routes } from 'react-router-dom'
import Account from './account/Account'
import AdminLayout from './admin/AdminLayout'
import AdminApprovals from './admin/approvals/AdminApprovals'
import AdminDashboard from './admin/dashboard/AdminDashboard'
import AdminInsights from './admin/insights/AdminInsights'
import AdminReports from './admin/reports/AdminReports'
import AdminReviews from './admin/reviews/AdminReviews'
import AdminUsers from './admin/users/AdminUsers'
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
import Grading from './instructor/Grading'
import InstructorDashboard from './instructor/InstructorDashboard'
import InstructorLayout from './instructor/InstructorLayout'
import Questions from './instructor/Questions.jsx'
import QuizEditor from './instructor/QuizEditor'
import Students from './instructor/Students'
import TeachingCourses from './instructor/TeachingCources'
import PublicLayout from './layouts/PublicLayout'
import StudentLayout from './layouts/StudentLayout'
import InstructorProfile from './pages/public/landing/InstructorProfile'
import CourseList from './pages/student/CourseList'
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
import Landing from './pages/public/Landing'
import './styles/theme.css' // last, so its styles win

// All the addresses of the website.
// A layout is the frame around the page: the side menu and the header.
export default function App() {
  return (
    <SessionGate>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
        </Route>

        {/* Login and register */}
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/password-reset/:token" element={<ResetPassword />} />
        <Route path="/waiting" element={<Waiting />} />

        {/* Everybody can open these, also without an account */}
        <Route element={<StudentLayout />}>
          <Route path="/courses" element={<CourseList />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/instructors/:id" element={<InstructorProfile />} />
        </Route>

        {/* Student */}
        <Route element={<RequireRole role="student" />}>
          <Route element={<StudentLayout />}>
            <Route path="/my-courses" element={<MyCourses />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/account" element={<Account />} />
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

        {/* Instructor */}
        <Route element={<RequireRole role="instructor" />}>
          <Route path="/instructor" element={<InstructorLayout />}>
            <Route index element={<InstructorDashboard />} />
            <Route path="courses" element={<TeachingCourses />} />
            <Route path="courses/new" element={<CourseEditor key="new" />} />
            <Route path="courses/:id" element={<CourseEditor key="edit" />} />
            <Route path="courses/:courseId/quiz" element={<QuizEditor key="new" />} />
            <Route path="courses/:courseId/quiz/:quizId" element={<QuizEditor key="edit" />} />
            <Route path="students" element={<Students />} />
            <Route path="grading" element={<Grading />} />
            <Route path="questions" element={<Questions />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<RequireRole role="admin" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/approvals" element={<AdminApprovals />} />
            <Route path="/admin/reviews" element={<AdminReviews />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/insights" element={<AdminInsights />} />
            <Route path="/admin/account" element={<Account />} />
          </Route>
        </Route>

        {/* An unknown address opens the login, and the login sends a logged in user to his first page */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </SessionGate>
  )
}
