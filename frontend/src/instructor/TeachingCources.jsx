import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadError from '../components/LoadError'
import PageState from '../components/PageState'
import Pagination from '../components/Pagination'
import { useData } from '../store/useData'
import { formatMoney } from '../utils/format.js'
import { usePages } from '../utils/hooks.js'
import './teaching-courses.css'

// All the courses of this instructor, 5 on each page, with edit and delete
export default function TeachingCourses() {
  const { data: courses, loading, error, reload, refresh } = useData('/instructor/courses')
  const { shown, pages } = usePages(courses ?? [], 0, 5)
  const [deleting, setDeleting] = useState(null) // the course in the "are you sure" window
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const ask = (course) => {
    setDeleteError('')
    setDeleting(course)
  }

  const deleteCourse = async () => {
    setBusy(true)
    try {
      await api.delete(`/instructor/courses/${deleting.id}`)
      setDeleting(null)
      refresh()
    } catch (requestError) {
      setDeleteError(requestError.message)
    }
    setBusy(false)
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
        <section className="panel teaching-list" aria-label="Your courses">
          <ul>
            {shown.map((course) => <CourseRow key={course.id} course={course} onDelete={() => ask(course)} />)}
          </ul>
          <Pagination {...pages} />
        </section>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this course?"
          text={`"${deleting.title}" and all its lessons and tests will be deleted. This cannot be undone.`}
          action="Delete course"
          busy={busy}
          error={deleteError}
          onConfirm={deleteCourse}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}

function CourseRow({ course, onDelete }) {
  const editLink = `/instructor/courses/${course.id}`

  return (
    <li className="teaching-row">
      <Link className="teaching-cover" to={editLink} tabIndex={-1} aria-hidden="true">
        {course.thumbnail ? <img src={`/storage/${course.thumbnail}`} alt="" /> : <BookOpen size={26} />}
      </Link>
      <div className="teaching-title">
        <h3><Link to={editLink}>{course.title}</Link></h3>
        <span className={`tag ${course.is_published ? 'tag-green' : ''}`}>{course.is_published ? 'Published' : 'Draft'}</span>
      </div>
      <dl className="teaching-facts">
        <div><dt>Price</dt><dd>{course.price > 0 ? formatMoney(course.price) : 'Free'}</dd></div>
        <div><dt>Lessons</dt><dd>{course.lessons_count}</dd></div>
        <div><dt>Learners</dt><dd>{course.students_count}</dd></div>
      </dl>
      <div className="teaching-actions">
        <Link className="btn btn-ghost" to={editLink}><Pencil size={16} aria-hidden="true" /> Edit</Link>
        <button className="icon-btn btn-danger" type="button" onClick={onDelete} aria-label={`Delete ${course.title}`} title="Delete course">
          <Trash2 size={18} />
        </button>
      </div>
    </li>
  )
}
