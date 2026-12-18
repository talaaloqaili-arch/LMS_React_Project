import { useState } from 'react'
import { Link } from 'react-router-dom'
import Board from '../community/Board'
import Field from '../components/Field.jsx'
import PageState from '../components/PageState'
import { useCourseData } from '../store/useCourseData'
import { useTitle } from '../utils/hooks.js'

// The instructor answers the questions of his students, course by course
export default function Questions() {
  useTitle('Questions')
  const { data: courses, loading, error, reload } = useCourseData('/instructor/courses')
  const [chosen, setChosen] = useState('')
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
      {error && (
        <section className="page-state" role="alert">
          <p>{error}</p>
          <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
        </section>
      )}
      {courses?.length === 0 && (
        <section className="page-state">
          <h2>You have no courses yet</h2>
          <Link className="btn btn-primary" to="/instructor/courses/new">Create a course</Link>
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
