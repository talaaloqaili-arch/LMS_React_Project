import { Send } from 'lucide-react'

export default function QuizProgress({ quiz, answered, sending, error, onJump }) {
  const total = quiz.questions.length
  const remaining = total - answered.length

  // The question can be on another page, so open its page first
  const jump = (event, id, index) => {
    event.preventDefault()
    onJump(index)
    setTimeout(() => document.getElementById(`question-${id}`)?.scrollIntoView({ behavior: 'smooth' }))
  }

  return (
    <aside className="sq-card sq-progress">
      <div className="sq-meta"><h2>Progress</h2><b>{answered.length} / {total}</b></div>
      <progress value={answered.length} max={total} aria-label="Questions answered" />
      <nav aria-label="Jump to question">
        {quiz.questions.map((q, index) => {
          const done = answered.includes(q)
          return <a key={q.id} className={done ? 'sq-done' : ''} href={`#question-${q.id}`}
            onClick={(event) => jump(event, q.id, index)}
            aria-label={`Question ${index + 1}, ${done ? 'answered' : 'unanswered'}`}>{index + 1}</a>
        })}
      </nav>
      <div className="sq-meta"><span>Passing score</span><b>{quiz.pass_mark}%</b></div>
      <button className="btn btn-primary" disabled={sending || remaining > 0}><Send size={17} />{sending ? 'Submitting…' : 'Submit quiz'}</button>
      <small role="status">{remaining ? `${remaining} ${remaining === 1 ? 'question' : 'questions'} left` : 'All questions answered'}</small>
      {error && <p role="alert">{error}</p>}
    </aside>
  )
}
