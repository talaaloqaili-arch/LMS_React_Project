import LoadError from '../../components/LoadError'
import Modal from '../../components/Modal.jsx'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData.js'
import { formatDate } from '../../utils/format.js'
import { usePages } from '../../utils/hooks.js'
import StudentProgress from './StudentProgress'

// Opens above the students page. It shows all the courses of this employee.
export default function StudentDetails({ id, name, onClose }) {
  const { data: student, loading, error, reload } = useData(`/admin/students/${id}`)
  const { shown, pages } = usePages(student?.courses ?? [])

  return (
    <Modal title={name} onClose={onClose} wide>
      {loading && <PageState text="Loading details" />}
      {error && <LoadError error={error} reload={reload} />}
      {student && (
        <>
          <p className="muted">{student.email}</p>
          {shown.map((course) => <CourseDetails key={course.id} course={course} />)}
          <Pagination {...pages} />
        </>
      )}
    </Modal>
  )
}

// One course of the student: the lessons he finished, and his tests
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
