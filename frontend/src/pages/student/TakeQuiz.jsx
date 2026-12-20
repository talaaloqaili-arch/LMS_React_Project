import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { api } from '../../api.js'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import QuizQuestion from './quiz/QuizQuestion'
import QuizProgress from './quiz/QuizProgress'

// The student answers the questions, then sends all the answers together
export default function TakeQuiz() {
  const quiz = useOutletContext()
  const navigate = useNavigate()
  const [values, setValues] = useState({}) // the answers: { questionId: the text, or the number of the option }
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const { questions } = quiz
  const { shown, start, pages, showItem } = usePages(questions)
  if (!questions.length) return <p className="sq-state">There are no questions in this quiz yet</p>

  // The button opens only when every question has an answer. The first option is 0, so we compare with undefined.
  const answered = questions.filter((q) => (q.type === 'scenario' ? values[q.id]?.trim() : values[q.id] !== undefined))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      const answers = questions.map((q) => (
        q.type === 'scenario'
          ? { question_id: q.id, text_answer: values[q.id] }
          : { question_id: q.id, selected_option: values[q.id] }
      ))
      const { data } = await api.post(`/v1/quizzes/${quiz.id}/submit`, { answers })
      navigate(`/quizzes/${quiz.id}/attempts/${data.data.id}`, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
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
