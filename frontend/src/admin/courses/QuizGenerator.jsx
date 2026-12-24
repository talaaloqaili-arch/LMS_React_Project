import { useState } from 'react'
import AiPanel from '../../ai/AiPanel.jsx'
import { writeQuestions } from '../../ai/aiRequests.js'
import Field from '../../components/Field.jsx'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import { QUESTION_TYPES } from './questions.js'

// Adds the value to the list, or removes it if it is already there
const toggle = (list, value) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value])

// The AI writes questions from the lessons. The admin checks them, then saves the test.
export default function QuizGenerator({ courseId, lessons, onQuestions }) {
  const withText = lessons.filter((lesson) => lesson.content)
  const { shown, pages } = usePages(withText)
  const [lessonIds, setLessonIds] = useState(withText.map((lesson) => lesson.id))
  const [types, setTypes] = useState(['mcq', 'true_false'])
  const [count, setCount] = useState(5)
  const [level, setLevel] = useState('medium')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(0)

  const generate = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setAdded(0)
    try {
      const questions = await writeQuestions(courseId, { lesson_ids: lessonIds, types, count, level })
      onQuestions(questions) // the test editor adds them to the test
      setAdded(questions.length)
    } catch (requestError) {
      setError(requestError.message)
    }
    setBusy(false)
  }

  return (
    <AiPanel className="generator" title="Write questions with AI" text="The AI reads your lessons and writes a first version. Check the questions before you save.">
      <form className="generator-form" onSubmit={generate}>
        {withText.length === 0 ? (
          <p className="form-error">Add text to at least one lesson first.</p>
        ) : (
          <>
            <fieldset className="checks">
              <legend>From these lessons</legend>
              {shown.map((lesson) => (
                <label key={lesson.id}><input type="checkbox" checked={lessonIds.includes(lesson.id)} onChange={() => setLessonIds(toggle(lessonIds, lesson.id))} /> {lesson.title}</label>
              ))}
              <Pagination {...pages} />
            </fieldset>
            <fieldset className="checks">
              <legend>Question types</legend>
              {Object.entries(QUESTION_TYPES).map(([type, label]) => (
                <label key={type}><input type="checkbox" checked={types.includes(type)} onChange={() => setTypes(toggle(types, type))} /> {label}</label>
              ))}
            </fieldset>
            <div className="field-row">
              <Field label="How many" type="number" required min="1" max="15" value={count} onChange={(event) => setCount(event.target.value)} />
              <Field label="Level" as="select" value={level} onChange={(event) => setLevel(event.target.value)}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </Field>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-blue" disabled={busy || !lessonIds.length || !types.length}>{busy ? 'Reading your lessons…' : 'Write questions'}</button>
            <p role="status">{added > 0 && `${added} ${added === 1 ? 'question was' : 'questions were'} added. Check them, then save the test.`}</p>
          </>
        )}
      </form>
    </AiPanel>
  )
}
