import { BookOpen, ChartNoAxesCombined, Trophy } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import StudentLogout from '../StudentLogout'
import '../student-courses.css'
import './learning.css'

export default function LearningHeader({ title }) {
  return (
    <header className="lr-header">
      <div className="student-courses-header">
        <h1>{title}</h1>
        <div className="row">
          <Link to="/courses" className="btn btn-primary">Find a course</Link>
          <StudentLogout />
        </div>
      </div>
      <nav aria-label="My learning">
        <NavLink to="/my-courses"><BookOpen size={18} />My courses</NavLink>
        <NavLink to="/progress"><ChartNoAxesCombined size={18} />Progress</NavLink>
        <NavLink to="/achievements"><Trophy size={18} />Achievements</NavLink>
      </nav>
    </header>
  )
}
