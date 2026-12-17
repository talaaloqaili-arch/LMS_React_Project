import { Navigate, Route, Routes } from 'react-router-dom'
import InstructorDashboard from './instructor/InstructorDashboard'
import InstructorLayout from './instructor/InstructorLayout'
import Students from './instructor/Students'
import CourseEditor from './instructor/CourcesEditor'
import TeachingCourses from './instructor/TeachingCources'
import InstructorProfile from './pages/public/landing/InstructorProfile'

export default function App() {
  return (
    <Routes>
      <Route path="/instructor" element={<InstructorLayout />}>
        <Route index element={<InstructorDashboard />} />
        <Route path="courses" element={<TeachingCourses />} />
        <Route path="courses/new" element={<CourseEditor />} />
        <Route path="courses/:id" element={<CourseEditor />} />
        <Route path="students" element={<Students />} />
      </Route>
      <Route path="/instructors/:id" element={<InstructorProfile />} />
      <Route path="*" element={<Navigate to="/instructor" replace />} />
    </Routes>
  )
}
