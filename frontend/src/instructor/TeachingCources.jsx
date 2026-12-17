import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import LogoutButton from '../auth/LogoutButton.jsx'
import { apiErrorMessage, instructorApi, useApiResource } from './instructorApi'

export default function TeachingCourses() {
  const { data: courses, loading, error, reload } = useApiResource('/instructor/courses')
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const courseList = Array.isArray(courses) ? courses : []

  const removeCourse = async (course) => {
    if (!window.confirm(`Delete "${course.title}" and its lessons? This cannot be undone.`)) return

    setDeletingId(course.id)
    setActionError('')
    try {
      await instructorApi.delete(`/instructor/courses/${course.id}`)
      reload()
    } catch (requestError) {
      setActionError(apiErrorMessage(requestError))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Courses</h1>
          <p>Manage your course content and publication status.</p>
        </div>
        <div className="page-actions">
          <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
          <LogoutButton className="btn btn-ghost">Log out</LogoutButton>
        </div>
      </header>

      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      {error ? (
        <section className="page-state" role="alert">
          <h2>Could not load your courses</h2>
          <p>{error}</p>
          <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
        </section>
      ) : loading ? (
        <section className="page-state" role="status">Loading courses…</section>
      ) : courseList.length === 0 ? (
        <section className="page-state">
          <BookOpen size={30} aria-hidden="true" />
          <h2>No courses yet</h2>
          <p>Create your first course, then add lessons in the course editor.</p>
          <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
        </section>
      ) : (
        <section className="my-courses" aria-label="Your courses">
          {courseList.map((course) => (
            <article className="my-course" key={course.id}>
              <Link className="my-course-cover" to={`/instructor/courses/${course.id}`} aria-label={`Edit ${course.title}`}>
                {course.thumbnail ? <img className="cover" src={`/storage/${course.thumbnail}`} alt="" /> : <BookOpen size={30} aria-hidden="true" />}
              </Link>
              <div>
                <span className={`tag ${course.is_published ? 'tag-green' : ''}`}>
                  {course.is_published ? 'Published' : 'Draft'}
                </span>
                <h3><Link to={`/instructor/courses/${course.id}`}>{course.title}</Link></h3>
                {course.summary && <p>{course.summary}</p>}
                <div className="course-facts">
                  <span>{course.price > 0 ? `$${Number(course.price).toFixed(2)}` : 'Free'}</span>
                  <span>{course.lessons_count} lessons</span>
                  <span>{course.students_count} learners</span>
                </div>
              </div>
              <div className="row" aria-label={`Actions for ${course.title}`}>
                <Link className="icon-btn" to={`/instructor/courses/${course.id}`} aria-label={`Edit ${course.title}`} title="Edit course">
                  <Pencil size={18} />
                </Link>
                <button
                  className="icon-btn btn-danger"
                  type="button"
                  aria-label={`Delete ${course.title}`}
                  title="Delete course"
                  disabled={deletingId === course.id}
                  onClick={() => removeCourse(course)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  )
}
