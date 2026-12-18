import { ArrowRight, History } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CourseQuizRow({ quiz }) {
  const path = `/quizzes/${quiz.id}`
  return (
    <article className="sq-card sq-row">
      <div>
        <h3>{quiz.title}</h3>
        <small>{quiz.questions_count} {quiz.questions_count === 1 ? 'question' : 'questions'} · {quiz.pass_mark}% to pass</small>
      </div>
      <div className="sq-actions">
        <Link className="btn btn-ghost" to={path + '/attempts'}><History size={17} />History</Link>
        {quiz.questions_count > 0 ? <Link className="btn btn-primary" to={path}>Take quiz <ArrowRight size={17} /></Link> : <small>No questions yet</small>}
      </div>
    </article>
  )
}
