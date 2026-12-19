import { formatDate } from '../admin/format.js'
import Modal from '../components/Modal.jsx'
import Pagination from '../components/Pagination'
import { usePages } from '../utils/hooks.js'
import { useApiResource } from './instructorApi'
import StudentProgress from './StudentProgress'

// Opens above the students page. It shows only the courses of this instructor.
export default function StudentDetails({ id, name, onClose }) {
  const { data: student, loading, error, reload } = useApiResource(`/instructor/students/${id}`)
  const { shown, pages } = usePages(student?.courses ?? [])

  return (
    <Modal title={name} onClose={onClose} wide>
      {error ? (
        <section className="page-state" role="alert">
          <p>{error}</p>
          <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
        </section>
      ) : loading ? (
        <section className="page-state" role="status">Loading details…</section>
      ) : (
        <>
          <p className="muted">{student.email}</p>
          {shown.map((course) => <CourseDetails key={course.id} course={course} />)}
          <Pagination {...pages} />
        </>
      )}
    </Modal>
  )
}

function CourseDetails({ course }) {
  const lessons = usePages(course.lessons)
  const attempts = usePages(course.attempts)
  const doneCount = course.lessons.filter((lesson) => lesson.is_done).length

  return (
    <section>
      <hr />
      <div className="panel-head">
        <h2>{course.title}</h2>
        <span className="cell-progress"><StudentProgress value={course.progress} done={Boolean(course.completed_at)} /></span>
      </div>
      <p className="muted">
        Joined {formatDate(course.joined_at)}{course.completed_at && `, finished ${formatDate(course.completed_at)}`}
      </p>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Lessons</th><th className="right">{doneCount} of {course.lessons.length} done</th></tr></thead>
          <tbody>
            {lessons.shown.map((lesson) => (
              <tr key={lesson.id}>
                <td>{lesson.title}</td>
                <td className="right"><span className={`tag${lesson.is_done ? ' tag-green' : ''}`}>{lesson.is_done ? 'Done' : 'Not yet'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination {...lessons.pages} />

      <div className="table-wrap">
        <table>
          <thead><tr><th>Tests</th><th className="right">Result</th></tr></thead>
          <tbody>
            {course.attempts.length === 0 && <tr><td colSpan="2" className="muted">No test yet</td></tr>}
            {attempts.shown.map((attempt) => (
              <tr key={attempt.id}>
                <td>{attempt.quiz}<small>{formatDate(attempt.created_at)}</small></td>
                <td className="right"><AttemptResult attempt={attempt} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination {...attempts.pages} />
    </section>
  )
}

function AttemptResult({ attempt }) {
  if (attempt.score === null) return <span className="tag">Needs grading</span>
  return <span className={`tag ${attempt.passed ? 'tag-green' : 'tag-red'}`}>{attempt.score}%, {attempt.passed ? 'passed' : 'not passed'}</span>
}
