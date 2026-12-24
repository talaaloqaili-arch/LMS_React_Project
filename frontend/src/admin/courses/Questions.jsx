import { useState } from 'react'
import { Link } from 'react-router-dom'
import Board from '../../community/Board'
import Field from '../../components/Field.jsx'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import { useTitle } from '../../utils/hooks.js'

// The admin answers the questions of the employees, course by course
export default function Questions() {
  useTitle('Questions')
  const { data: courses, loading, error, reload } = useData('/admin/courses')
  const [chosen, setChosen] = useState('') // at first nothing is chosen, so the first course opens
  const courseId = chosen || courses?.[0]?.id

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Questions</h1>
          <p>Answer what your learners ask on the board of each course.</p>
        </div>
      </header>

      {loading && <PageState text="Loading your courses" />}
      {error && <LoadError error={error} reload={reload} />}
      {courses?.length === 0 && (
        <section className="page-state">
          <h2>You have no courses yet</h2>
          <Link className="btn btn-primary" to="/admin/courses/new">Create a course</Link>
        </section>
      )}
      {courseId && (
        <section className="panel">
          <div className="questions-course">
            <Field label="Course" as="select" value={courseId} onChange={(event) => setChosen(event.target.value)}>
              {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </Field>
          </div>
          <Board key={courseId} courseId={courseId} />
        </section>
      )}
    </>
  )
}
