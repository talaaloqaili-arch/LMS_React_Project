import { Link } from 'react-router-dom'
import '../student-courses.css'
import './learning.css'

export default function LearningHeader({ title }) {
  return (
    <header className="lr-header">
      <div className="student-courses-header">
        <h1>{title}</h1>
        <div className="row">
          <Link to="/courses" className="btn btn-primary">Find a course</Link>
        </div>
      </div>
    </header>
  )
}
