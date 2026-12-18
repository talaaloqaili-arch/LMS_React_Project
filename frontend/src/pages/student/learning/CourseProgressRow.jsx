import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CourseProgressRow({ course }) {
  const done = course.progress === 100
  const action = done ? 'Review' : course.progress ? 'Continue' : 'Start'
  return (
    <li>
      <Link to={`/learn/${course.id}`} className={done ? 'lr-course lr-complete' : 'lr-course'}>
        <span className="lr-icon">{done ? <CheckCircle2 /> : <BookOpen />}</span>
        <div>
          <h3>{course.title}</h3>
          <small>{done ? 'Completed' : course.progress ? 'In progress' : 'Not started'}</small>
        </div>
        <div className="lr-track">
          <progress value={course.progress} max="100" aria-label={course.title} />
          <b>{course.progress}%</b>
        </div>
        <span>{action}<ArrowRight size={17} /></span>
      </Link>
    </li>
  )
}
