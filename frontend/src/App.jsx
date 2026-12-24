import { Navigate, Route, Routes } from 'react-router-dom'
import Account from './account/Account'
import AdminLayout from './admin/AdminLayout'
import CourseEditor from './admin/courses/CourseEditor'
import Courses from './admin/courses/Courses'
import Grading from './admin/courses/Grading'
import Questions from './admin/courses/Questions.jsx'
import QuizEditor from './admin/courses/QuizEditor'
import Students from './admin/courses/Students'
import AdminDashboard from './admin/dashboard/AdminDashboard'
import AdminInsights from './admin/insights/AdminInsights'
import AdminReports from './admin/reports/AdminReports'
import AdminUsers from './admin/users/AdminUsers'
import AdminLogin from './auth/AdminLogin'
import ForgotPassword from './auth/ForgotPassword'
import GuestOnly from './auth/GuestOnly'
import Login from './auth/Login'
import RequireRole from './auth/RequireRole'
import ResetPassword from './auth/ResetPassword'
import SessionGate from './auth/SessionGate'
import PublicLayout from './layouts/PublicLayout'
import StudentLayout from './layouts/StudentLayout'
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

        {/* Login. There is no sign up: the admin adds the accounts. */}
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/password-reset/:token" element={<ResetPassword />} />

        {/* Everybody can open these, also without an account */}
        <Route element={<StudentLayout />}>
          <Route path="/courses" element={<CourseList />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
        </Route>

        {/* Employee (the role is called "student" in the database) */}
        <Route element={<RequireRole role="student" />}>
          <Route element={<StudentLayout />}>
            <Route path="/my-courses" element={<MyCourses />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/account" element={<Account />} />
          </Route>
          <Route path="/learn/:id" element={<CoursePlayer />} />
          <Route path="/quizzes/:quizId" element={<QuizLayout />}>
            <Route index element={<TakeQuiz />} />
            <Route path="attempts" element={<QuizHistory />} />
            <Route path="attempts/:attemptId" element={<QuizResult />} />
          </Route>
        </Route>

        {/* Admin: the courses, the employees and the numbers */}
        <Route element={<RequireRole role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/new" element={<CourseEditor key="new" />} />
            <Route path="courses/:id" element={<CourseEditor key="edit" />} />
            <Route path="courses/:courseId/quiz" element={<QuizEditor key="new" />} />
            <Route path="courses/:courseId/quiz/:quizId" element={<QuizEditor key="edit" />} />
            <Route path="students" element={<Students />} />
            <Route path="grading" element={<Grading />} />
            <Route path="questions" element={<Questions />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="insights" element={<AdminInsights />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>

        {/* An unknown address opens the login, and the login sends a logged in user to his first page */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </SessionGate>
  )
}
