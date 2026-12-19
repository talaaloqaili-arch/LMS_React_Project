import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { readError } from '../../auth/api'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import { submitQuiz } from './studentQuizApi'
import QuizQuestion from './quiz/QuizQuestion'
import QuizProgress from './quiz/QuizProgress'

export default function TakeQuiz() {
  const quiz = useOutletContext()
  const navigate = useNavigate()
  const [values, setValues] = useState({})
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const { questions } = quiz
  const { shown, start, pages, showItem } = usePages(questions)
  if (!questions.length) return <p className="sq-state">There are no questions in this quiz yet.</p>

  const answered = questions.filter(q => q.type === 'scenario' ? values[q.id]?.trim() : Number.isInteger(values[q.id]))

  async function submit(event) {
    event.preventDefault()
    if (sending || answered.length !== questions.length) return
    setError('')
    setSending(true)
    try {
      const result = await submitQuiz(quiz.id, questions.map(q => ({
        question_id: q.id,
        [q.type === 'scenario' ? 'text_answer' : 'selected_option']: values[q.id],
      })))
      navigate(`/quizzes/${quiz.id}/attempts/${result.id}`, { replace: true })
    } catch (err) {
      setError(readError(err).message)
      setSending(false)
    }
  }

  return (
    <form className="sq-grid" onSubmit={submit}>
      <div className="sq-stack">
        {shown.map((q, index) => (
          <QuizQuestion key={q.id} question={q} number={start + index + 1} disabled={sending}
            value={values[q.id]} onChange={value => setValues(old => ({ ...old, [q.id]: value }))} />
        ))}
        <Pagination {...pages} />
      </div>
      <QuizProgress quiz={quiz} answered={answered} sending={sending} error={error} onJump={showItem} />
    </form>
  )
}
