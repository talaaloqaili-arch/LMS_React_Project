import '../student-courses.css'
import './learning.css'

export default function LearningHeader({ title }) {
  return (
    <header className="lr-header">
      <div className="student-courses-header">
        <h1>{title}</h1>
      </div>
    </header>
  )
}
