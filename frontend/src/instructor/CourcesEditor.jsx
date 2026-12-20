import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import PageState from '../components/PageState'
import { useData } from '../store/useData'
import CourseForm from './CourseForm'
import LessonsPanel from './LessonsPanel'
import QuizzesPanel from './QuizzesPanel'

// Creates a course (no id in the address) or edits one.
// The page has 3 parts: CourseForm, LessonsPanel and QuizzesPanel.
export default function CourseEditor() {
  const { id } = useParams()
  const { data, loading, error, refresh } = useData(id ? `/instructor/courses/${id}` : null)
  const [publishError, setPublishError] = useState('')

  if (loading) return <PageState text="Loading course" />
  if (error) {
    return (
      <section className="page-state" role="alert">
        <h2>Could not load this course</h2>
        <p>{error}</p>
        <Link className="btn btn-ghost" to="/instructor/courses">Back to courses</Link>
      </section>
    )
  }

  // A new course has only the form. The lessons come after it is saved.
  if (!data) {
    return (
      <>
        <Header title="Create a course" text="Add the basic details, then save to start adding lessons." />
        <CourseForm />
      </>
    )
  }

  const { course, lessons, quizzes } = data

  const publish = async () => {
    setPublishError('')
    try {
      await api.patch(`/instructor/courses/${id}/publish`, { is_published: !course.is_published })
      refresh()
    } catch (requestError) {
      setPublishError(requestError.message)
    }
  }

  return (
    <>
      <Header title={course.title} text="Edit the course details and organize lessons.">
        <button type="button" className={`btn ${course.is_published ? 'btn-ghost' : 'btn-primary'}`} onClick={publish}>
          {course.is_published ? 'Unpublish' : 'Publish'}
        </button>
      </Header>
      {publishError && <p className="form-error" role="alert">{publishError}</p>}

      <div className="editor">
        <CourseForm course={course} onSaved={refresh} />
        <div>
          <LessonsPanel courseId={id} lessons={lessons} onChanged={refresh} />
          <QuizzesPanel courseId={id} quizzes={quizzes} />
        </div>
      </div>
    </>
  )
}

function Header({ title, text, children }) {
  return (
    <header className="page-header">
      <div>
        <Link className="row" to="/instructor/courses"><ArrowLeft size={16} /> Courses</Link>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <div className="page-actions">{children}</div>
    </header>
  )
}
