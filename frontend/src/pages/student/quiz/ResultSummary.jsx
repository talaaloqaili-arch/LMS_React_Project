import { Clock, RotateCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import AttemptStatus from './AttemptStatus'

export default function ResultSummary({ quiz, result, reload }) {
  const pending = result.status === 'needs_grading'
  return (
    <div className="sq-summary">
      <div className="sq-ring" style={{ '--score': (result.score ?? 0) + '%' }}>
        {pending ? <Clock size={36} /> : <b>{result.score}%</b>}
      </div>
      <div>
        <AttemptStatus attempt={result} />
        <p>{pending ? 'Your instructor will review your written answers before your final score is available.' : `Passing score: ${quiz.pass_mark}%`}</p>
      </div>
      {pending ? <button className="btn btn-ghost" onClick={reload}><RotateCw size={16} />Check status</button>
        : <Link className="btn btn-primary" to={`/quizzes/${quiz.id}`}>Try again</Link>}
    </div>
  )
}
