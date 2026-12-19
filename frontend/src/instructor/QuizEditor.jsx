// Tala: please add these lines.
// 1) App.jsx, inside the "/instructor" route, after "courses/:id":
//   import QuizEditor from './instructor/QuizEditor'
//   <Route path="courses/:courseId/quiz" element={<QuizEditor key="new" />} />
//   <Route path="courses/:courseId/quiz/:quizId" element={<QuizEditor key="edit" />} />
//
// 2) CourcesEditor.jsx, in the "Assessments" panel:
//   beside the title, in panel-head:
//     <Link className="btn btn-ghost" to={`/instructor/courses/${id}/quiz`}><Plus size={16} /> Add test</Link>
//   in every <li>, after the <div>:
//     <Link className="btn btn-ghost" to={`/instructor/courses/${id}/quiz/${quiz.id}`}>Edit</Link>

import { ArrowLeft, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Field from '../components/Field.jsx'
import Pagination from '../components/Pagination'
import { usePages, useTitle } from '../utils/hooks.js'
import { apiErrorMessage, instructorApi, useApiResource } from './instructorApi'
import QuestionEdit from './QuestionEdit'
import QuizGenerator from './QuizGenerator'
import { emptyQuestion, QUESTION_TYPES, readyToSend, withKey, isComplete } from './questions'

const newQuiz = { title: '', pass_mark: 70, questions: [], attempts_count: 0 }

export default function QuizEditor() {
  const { courseId, quizId } = useParams()
  useTitle(quizId ? 'Edit test' : 'Create a test')
  const course = useApiResource(`/instructor/courses/${courseId}`)
  const quiz = useApiResource(quizId ? `/instructor/quizzes/${quizId}` : null)
  const error = course.error || quiz.error

  if (error) {
    return (
      <section className="page-state" role="alert">
        <h2>Could not open this test</h2>
        <p>{error}</p>
        <Link className="btn btn-ghost" to="/instructor/courses">Back to courses</Link>
      </section>
    )
  }
  if (course.loading || quiz.loading) return <section className="page-state" role="status">Loading test…</section>

  return <Editor course={course.data.course} lessons={course.data.lessons} quiz={quiz.data ?? newQuiz} />
}

function Editor({ course, lessons, quiz }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState(quiz.title)
  const [passMark, setPassMark] = useState(quiz.pass_mark)
  const [questions, setQuestions] = useState(() => quiz.questions.map(withKey))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const { shown, start, pages, showItem } = usePages(questions)

  const coursePage = `/instructor/courses/${course.id}`
  // The server does not change the questions after a student answers them
  const locked = quiz.attempts_count > 0

  const add = (list) => {
    setError('')
    setQuestions((old) => [...old, ...list.map(withKey)])
    showItem(questions.length) // Opens the page of the new questions
  }
  const change = (key, values) => setQuestions((old) => old.map((question) => (question.key === key ? { ...question, ...values } : question)))
  const remove = (key) => setQuestions((old) => old.filter((question) => question.key !== key))

  const save = async (event) => {
    event.preventDefault()
    if (questions.length === 0) return setError('Add at least one question.')

    // The browser checks only the questions of the open page
    const empty = questions.findIndex((question) => !isComplete(question))
    if (empty !== -1) {
      showItem(empty)
      return setError(`Question ${empty + 1} is not complete.`)
    }

    setBusy(true)
    setError('')
    const data = { title, pass_mark: passMark }
    if (!locked) data.questions = questions.map(readyToSend)
    try {
      if (quiz.id) await instructorApi.put(`/instructor/quizzes/${quiz.id}`, data)
      else await instructorApi.post(`${coursePage}/quizzes`, data)
      navigate(coursePage)
    } catch (requestError) {
      setError(apiErrorMessage(requestError))
      setBusy(false)
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <Link className="row" to={coursePage}><ArrowLeft size={16} aria-hidden="true" /> {course.title}</Link>
          <h1>{quiz.id ? 'Edit test' : 'Create a test'}</h1>
          <p>Write the questions yourself, or let the AI write a first version from your lessons.</p>
        </div>
        <div className="page-actions">
          <Link className="btn btn-ghost" to={coursePage}>Cancel</Link>
          <button className="btn btn-primary" form="quiz-form" disabled={busy}>{busy ? 'Saving…' : 'Save test'}</button>
        </div>
      </header>

      {error && <p className="form-error" role="alert">{error}</p>}
      {locked && <p className="notice">Students already took this test, so the questions are closed. You can change the title and the pass mark.</p>}

      <div className={locked ? '' : 'editor editor-quiz'}>
        <form id="quiz-form" onSubmit={save}>
          <section className="panel field-row">
            <Field label="Test title" required maxLength="150" value={title} onChange={(event) => setTitle(event.target.value)} />
            <Field label="Pass mark (%)" type="number" required min="1" max="100" value={passMark} onChange={(event) => setPassMark(event.target.value)} />
          </section>

          {shown.map((question, index) => (
            <QuestionEdit
              key={question.key}
              question={question}
              number={start + index + 1}
              locked={locked}
              onChange={(values) => change(question.key, values)}
              onRemove={() => remove(question.key)}
            />
          ))}
          <Pagination {...pages} />

          {!locked && (
            <div className="row">
              {Object.entries(QUESTION_TYPES).map(([type, label]) => (
                <button key={type} className="btn btn-ghost" type="button" onClick={() => add([emptyQuestion(type)])}><Plus size={18} aria-hidden="true" /> {label}</button>
              ))}
            </div>
          )}
        </form>

        {!locked && <QuizGenerator courseId={course.id} lessons={lessons} onQuestions={add} />}
      </div>
    </>
  )
}
