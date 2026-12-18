import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import AttemptStatus from './AttemptStatus'

export default function AttemptRow({ attempt, number }) {
  return (
    <Link className="sq-card sq-row sq-attempt" to={String(attempt.id)}>
      <div>
        <h3>Attempt {number}</h3>
        <small>{new Date(attempt.created_at).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}</small>
      </div>
      <div className="sq-actions">
        {attempt.score != null && <b>{attempt.score}%</b>}
        <AttemptStatus attempt={attempt} />
        <ChevronRight size={19} />
      </div>
    </Link>
  )
}
