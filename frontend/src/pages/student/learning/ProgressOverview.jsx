import { CircleCheckBig, CirclePlay, ClipboardCheck } from 'lucide-react'

export default function ProgressOverview({ summary, quizzes }) {
  const percent = summary.overall_progress
  return (
    <section className="lr-overview" aria-label="Learning overview">
      <div className="lr-hero">
        <div className="lr-ring" style={{ '--percent': percent + '%' }}><strong>{percent}%</strong></div>
        <div>
          <h2>Overall progress</h2>
          <p>Average across {summary.total} {summary.total === 1 ? 'course' : 'courses'}</p>
        </div>
      </div>
      <article><CircleCheckBig /><b>{summary.completed}</b><h3>Completed</h3><small>of {summary.total} courses</small></article>
      <article><CirclePlay /><b>{summary.in_progress}</b><h3>In progress</h3><small>{summary.not_started} not started</small></article>
      <article><ClipboardCheck /><b>{quizzes.average_score == null ? '—' : quizzes.average_score + '%'}</b>
        <h3>Quiz average</h3><small>{quizzes.attempts - quizzes.pending} graded · {quizzes.pending} pending</small>
      </article>
    </section>
  )
}
