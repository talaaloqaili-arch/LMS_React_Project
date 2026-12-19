import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { deleteCourse } from '../store/coursesSlice'
import Pagination from '../components/Pagination'
import { useCourseData } from '../store/useCourseData'
import { usePages } from '../utils/hooks.js'

export default function TeachingCourses() {
  const dispatch = useDispatch()
  const { data: courses, loading, error, reload } = useCourseData('/instructor/courses')
  const [actionError, setActionError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const courseList = Array.isArray(courses) ? courses : []
  const { shown, pages } = usePages(courseList)

  const removeCourse = async (course) => {
    if (!window.confirm(`Delete "${course.title}" and its lessons? This cannot be undone.`)) return

    setDeletingId(course.id)
    setActionError('')
    try {
      await dispatch(deleteCourse(course.id)).unwrap()
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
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
          {shown.map((course) => (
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
      <Pagination {...pages} />
    </>
  )
}
