import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import LoadError from '../components/LoadError'
import PageState from '../components/PageState'
import Pagination from '../components/Pagination'
import { useData } from '../store/useData'
import { formatMoney } from '../utils/format.js'
import { usePages } from '../utils/hooks.js'

// All the courses of this instructor, with edit and delete
export default function TeachingCourses() {
  const { data: courses, loading, error, reload, refresh } = useData('/instructor/courses')
  const { shown, pages } = usePages(courses ?? [])
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const deleteCourse = async (course) => {
    if (!window.confirm(`Delete "${course.title}" and its lessons? This cannot be undone.`)) return

    setDeletingId(course.id)
    setDeleteError('')
    try {
      await api.delete(`/instructor/courses/${course.id}`)
      refresh()
    } catch (requestError) {
      setDeleteError(requestError.message)
    }
    setDeletingId(null)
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

      {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
      {loading && <PageState text="Loading courses" />}
      {error && <LoadError title="Could not load your courses" error={error} reload={reload} />}

      {courses?.length === 0 && (
        <section className="page-state">
          <BookOpen size={30} aria-hidden="true" />
          <h2>No courses yet</h2>
          <p>Create your first course, then add lessons in the course editor.</p>
          <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
        </section>
      )}
      {courses?.length > 0 && (
        <section className="my-courses" aria-label="Your courses">
          {shown.map((course) => (
            <CourseCard key={course.id} course={course} deleting={deletingId === course.id} onDelete={() => deleteCourse(course)} />
          ))}
        </section>
      )}
      <Pagination {...pages} />
    </>
  )
}

function CourseCard({ course, deleting, onDelete }) {
  return (
    <article className="my-course">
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
          <span>{course.price > 0 ? formatMoney(course.price) : 'Free'}</span>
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
          disabled={deleting}
          onClick={onDelete}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </article>
  )
}
