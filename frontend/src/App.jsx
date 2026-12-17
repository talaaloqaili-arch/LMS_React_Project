import { lazy, Suspense, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PageState from './components/PageState'
import RequireRole from './components/RequireRole'
import Toasts from './components/Toasts'
import AppLayout from './layouts/AppLayout'
import PublicLayout from './layouts/PublicLayout'
import Landing from './pages/public/Landing'
import { restoreSession, sessionEnded } from './store/authSlice'
import { homeOf, SESSION_FLAG } from './utils/constants'
import AuthRoutes from './auth/AuthRoutes.jsx'

// Each page is loaded only when it is opened
const CourseDetails = lazy(() => import('./pages/public/CourseDetails'))
const CourseList = lazy(() => import('./pages/public/CourseList'))
const InstructorProfile = lazy(() => import('./pages/public/InstructorProfile'))
const Login = lazy(() => import('./pages/public/Login'))
const Register = lazy(() => import('./pages/public/Register'))
const Waiting = lazy(() => import('./pages/public/Waiting'))

const Achievements = lazy(() => import('./pages/student/Achievements'))
const CoursePlayer = lazy(() => import('./pages/student/CoursePlayer'))
const MyCourses = lazy(() => import('./pages/student/MyCourses'))
const Payment = lazy(() => import('./pages/student/Payment'))
const PaymentSuccess = lazy(() => import('./pages/student/PaymentSuccess'))
const Progress = lazy(() => import('./pages/student/Progress'))
const QuizResult = lazy(() => import('./pages/student/QuizResult'))
const TakeQuiz = lazy(() => import('./pages/student/TakeQuiz'))

const CourseEditor = lazy(() => import('./pages/instructor/CourseEditor'))
const Grading = lazy(() => import('./pages/instructor/Grading'))
const InstructorDashboard = lazy(() => import('./pages/instructor/InstructorDashboard'))
const QuizEditor = lazy(() => import('./pages/instructor/QuizEditor'))
const Students = lazy(() => import('./pages/instructor/Students'))
const TeachingCourses = lazy(() => import('./pages/instructor/TeachingCourses'))

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const Approvals = lazy(() => import('./pages/admin/Approvals'))
const Insights = lazy(() => import('./pages/admin/Insights'))
const Reports = lazy(() => import('./pages/admin/Reports'))
const UsersPage = lazy(() => import('./pages/admin/Users'))

// Logged-in users do not need the login page
function GuestOnly({ children }) {
  const { user, ready } = useSelector((state) => state.auth)
  const from = useLocation().state?.from
  if (!ready) return <PageState status="loading" />
  return user ? <Navigate to={(user.role === 'student' && from) || homeOf(user)} replace /> : children
}

export default function App() {
  const dispatch = useDispatch()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    let hadSession = true
    try {
      hadSession = Boolean(localStorage.getItem(SESSION_FLAG))
    } catch {
      // localStorage is closed, so ask the server
    }
    dispatch(hadSession ? restoreSession() : sessionEnded())
  }, [dispatch])

  useEffect(() => {
    const target = hash && document.querySelector(hash)
    if (target) target.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <>
      <Suspense fallback={<PageState status="loading" />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path="courses" element={<CourseList />} />
            <Route path="courses/:id" element={<CourseDetails />} />
            <Route path="instructors/:id" element={<InstructorProfile />} />
            <Route path="waiting" element={<Waiting />} />
            <Route element={<RequireRole roles={['student']} />}>
              <Route path="payment/success" element={<PaymentSuccess />} />
              <Route path="payment/:id" element={<Payment />} />
            </Route>
          </Route>

          <Route path="login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="register" element={<GuestOnly><Register /></GuestOnly>} />

          {/* Instructors and admins can open the player to preview a course */}
          <Route element={<RequireRole roles={['student', 'instructor', 'admin']} />}>
            <Route path="learn/:id" element={<CoursePlayer />} />
          </Route>

          <Route element={<RequireRole roles={['student']} />}>
            <Route path="quiz/:id" element={<TakeQuiz />} />
            <Route path="attempts/:id" element={<QuizResult />} />
            <Route element={<AppLayout />}>
              <Route path="my-courses" element={<MyCourses />} />
              <Route path="progress" element={<Progress />} />
              <Route path="achievements" element={<Achievements />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['instructor']} />}>
            <Route path="instructor" element={<AppLayout />}>
              <Route index element={<InstructorDashboard />} />
              <Route path="courses" element={<TeachingCourses />} />
              <Route path="courses/new" element={<CourseEditor key="new" />} />
              <Route path="courses/:id" element={<CourseEditor key="edit" />} />
              <Route path="courses/:courseId/quiz" element={<QuizEditor key="new" />} />
              <Route path="courses/:courseId/quiz/:quizId" element={<QuizEditor key="edit" />} />
              <Route path="grading" element={<Grading />} />
              <Route path="students" element={<Students />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['instructor', 'admin']} />}>
            <Route element={<AppLayout />}>
              <Route path="insights" element={<Insights />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['admin']} />}>
            <Route path="admin" element={<AppLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="approvals" element={<Approvals />} />
              <Route path="reports" element={<Reports />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toasts />
    </>
  )
}
