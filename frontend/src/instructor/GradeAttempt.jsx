import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { timeAgo } from '../admin/format.js'
import { suggestGrades } from '../ai/aiRequests.js'
import { apiErrorMessage, instructorApi } from './instructorApi'

const emptyGrade = { points: '', feedback: '' }

// One test of one student, with the answers that need a grade
export default function GradeAttempt({ attempt, onSaved }) {
  const dispatch = useDispatch()
  const [grades, setGrades] = useState({}) // { questionId: { points, feedback } }
  const [busy, setBusy] = useState('') // 'ai' or 'save'
  const [error, setError] = useState('')

  const gradeOf = (id) => grades[id] ?? emptyGrade
  const change = (id, values) => setGrades((old) => ({ ...old, [id]: { ...emptyGrade, ...old[id], ...values } }))

  // The suggestion only fills the form. The instructor can change everything before saving.
  const suggest = async () => {
    setBusy('ai')
    setError('')
    const result = await dispatch(suggestGrades(attempt.id))
    if (suggestGrades.rejected.match(result)) setError(result.payload.message)
    else result.payload.forEach(({ question_id, points, feedback }) => change(question_id, { points, feedback }))
    setBusy('')
  }

  const save = async (event) => {
    event.preventDefault()
    setBusy('save')
    setError('')
    try {
      const { data } = await instructorApi.post(`/instructor/grading/${attempt.id}`, {
        grades: attempt.answers.map(({ question_id }) => ({ question_id, ...gradeOf(question_id) })),
      })
      onSaved(data)
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
      setBusy('')
    }
  }

  return (
    <form className="panel grade" onSubmit={save}>
      <div className="panel-head">
        <div>
          <h2>{attempt.student}</h2>
          <small className="muted">
            {attempt.quiz}, {timeAgo(attempt.created_at)}.
            {attempt.auto_max > 0 && <> Other questions: {attempt.auto_points}/{attempt.auto_max}.</>}
          </small>
        </div>
        <button className="btn btn-blue" type="button" onClick={suggest} disabled={Boolean(busy)}>
          <Sparkles size={18} aria-hidden="true" /> {busy === 'ai' ? 'Reading the answer…' : 'Suggest a grade'}
        </button>
      </div>

      {attempt.answers.map((answer) => (
        <div className="grade-answer" key={answer.question_id}>
          <p><b>{answer.question}</b></p>
          <blockquote>{answer.text_answer || 'The student did not write an answer.'}</blockquote>
          {answer.model_answer && <details><summary>Ideal answer</summary><p>{answer.model_answer}</p></details>}
          <div className="grade-form">
            <label className="points">
              Points <input type="number" required min="0" max={answer.max_points} step="any" value={gradeOf(answer.question_id).points} onChange={(event) => change(answer.question_id, { points: event.target.value })} /> of {answer.max_points}
            </label>
            <textarea rows="2" maxLength="2000" placeholder="Feedback for the student" aria-label="Feedback for the student" value={gradeOf(answer.question_id).feedback} onChange={(event) => change(answer.question_id, { feedback: event.target.value })} />
          </div>
        </div>
      ))}

      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={Boolean(busy)}>{busy === 'save' ? 'Saving…' : 'Save grade'}</button>
    </form>
  )
}
