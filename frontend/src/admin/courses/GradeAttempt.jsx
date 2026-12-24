import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { suggestGrades } from '../../ai/aiRequests.js'
import { api } from '../../api.js'
import { timeAgo } from '../../utils/format.js'

const emptyGrade = { points: '', feedback: '' }

// One test of one employee, with the answers that need a grade
export default function GradeAttempt({ attempt, onSaved }) {
  const [grades, setGrades] = useState({}) // { questionId: { points, feedback } }
  const [busy, setBusy] = useState('') // 'ai' or 'save'
  const [error, setError] = useState('')

  const gradeOf = (id) => grades[id] ?? emptyGrade
  const change = (id, values) => setGrades((old) => ({ ...old, [id]: { ...emptyGrade, ...old[id], ...values } }))

  // The suggestion only fills the form. The admin can change everything before saving.
  const suggest = async () => {
    setBusy('ai')
    setError('')
    try {
      const suggestions = await suggestGrades(attempt.id)
      for (const { question_id, points, feedback } of suggestions) change(question_id, { points, feedback })
    } catch (requestError) {
      setError(requestError.message)
    }
    setBusy('')
  }

  const save = async (event) => {
    event.preventDefault()
    setBusy('save')
    setError('')
    try {
      const { data } = await api.post(`/admin/grading/${attempt.id}`, {
        grades: attempt.answers.map(({ question_id }) => ({ question_id, ...gradeOf(question_id) })),
      })
      onSaved(data)
    } catch (requestError) {
      setError(requestError.message)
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
          <blockquote>{answer.text_answer || 'The employee did not write an answer.'}</blockquote>
          {answer.model_answer && <details><summary>Ideal answer</summary><p>{answer.model_answer}</p></details>}
          <div className="grade-form">
            <label className="points">
              Points <input type="number" required min="0" max={answer.max_points} step="any" value={gradeOf(answer.question_id).points} onChange={(event) => change(answer.question_id, { points: event.target.value })} /> of {answer.max_points}
            </label>
            <textarea rows="2" maxLength="2000" placeholder="Feedback for the employee" aria-label="Feedback for the employee" value={gradeOf(answer.question_id).feedback} onChange={(event) => change(answer.question_id, { feedback: event.target.value })} />
          </div>
        </div>
      ))}

      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={Boolean(busy)}>{busy === 'save' ? 'Saving…' : 'Save grade'}</button>
    </form>
  )
}
