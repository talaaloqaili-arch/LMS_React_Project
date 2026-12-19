import { BookOpenText, CirclePlay, Clock, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readError } from '../../auth/api'
import Reviews from '../../community/Reviews'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import CatalogCourseCover from './CatalogCourseCover'
import StudentLogout from './StudentLogout'
import { coursePrice, joinFreeCourse, useStudentResource } from './studentCoursesApi'
import './student-courses.css'

function CourseAction({ course, isEnrolled, signedIn, canEnroll }) {
  const [joined, setJoined] = useState(isEnrolled)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function join() {
    setBusy(true)
    setError('')
    try {
      await joinFreeCourse(course.id)
      setJoined(true)
    } catch (error) {
      setError(readError(error).message)
    } finally {
      setBusy(false)
    }
  }

  if (joined) return <Link className="btn btn-primary btn-big" to={`/learn/${course.id}`}>Open course</Link>
  if (course.price_minor > 0 && (!signedIn || canEnroll)) {
    return <Link className="btn btn-primary btn-big" to={`/payment/${course.id}`}>Buy this course</Link>
  }
  if (!signedIn) {
    return <Link className="btn btn-primary btn-big" to="/login" state={{ from: `/courses/${course.id}` }}>Log in to join</Link>
  }
  if (!canEnroll) return <p className="muted">Only students can join courses.</p>

  return (
    <>
      <button type="button" className="btn btn-primary btn-big" disabled={busy} onClick={join}>
        {busy ? 'Joining…' : 'Join for free'}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  )
}

export default function CourseDetails() {
  const { id } = useParams()
  const validId = /^[1-9][0-9]*$/.test(id)
  const { data, loading, error, reload } = useStudentResource(validId ? `/v1/courses/${id}` : null)

  const lessonList = usePages(data?.data?.lessons ?? [])

  if (loading) return <main className="container page"><PageState text="Loading course details" /></main>
  if (!data?.data) return (
    <main className="container page page-state">
      <h1>Course unavailable</h1>
      {error && <p role="alert">{error}</p>}
      {validId && <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>}
      <Link to="/courses">Back to courses</Link>
      <StudentLogout />
    </main>
  )

  const { course, summary, instructor_headline, lessons, minutes, is_enrolled, is_signed_in, can_enroll } = data.data
  const initials = course.instructor.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('')

  return (
    <main className="container page course-page student-course-details">
      <div className="course-main">
        <header className="course-hero">
        <span className="student-course-category">{course.category.name}</span>
        <h1>{course.title}</h1>
        {summary && summary !== course.description && <p className="lead">{summary}</p>}
        <div className="course-facts">
          <span><BookOpenText size={18} aria-hidden="true" /> {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}</span>
          <span><Clock size={18} aria-hidden="true" /> {minutes} min</span>
          <span className="capital">{course.level}</span>
        </div>
        </header>

        <section>
          <h2>About this course</h2>
          <p className="student-course-description">{course.description}</p>
        </section>

        <section>
          <h2>What is inside</h2>
          {lessons.length === 0 ? <p className="muted">No lessons have been added yet.</p> : (
            <ol className="syllabus" start={lessonList.start + 1}>
              {lessonList.shown.map((lesson) => (
                <li key={lesson.id}>
                  {lesson.type === 'video' ? <CirclePlay size={22} aria-hidden="true" /> : <BookOpenText size={22} aria-hidden="true" />}
                  <span>{lesson.title}</span>
                  <small>{lesson.type === 'video' ? 'Video' : 'Reading'}, {lesson.minutes} min</small>
                  {!is_enrolled && <Lock size={16} aria-label="Requires enrollment" />}
                </li>
              ))}
            </ol>
          )}
          <Pagination {...lessonList.pages} />
        </section>

        <section>
          <h2>Your instructor</h2>
          <Link className="person" to={`/instructors/${course.instructor.id}`}>
            <span className="avatar avatar-red student-course-avatar" aria-hidden="true">{initials}</span>
            <div><b>{course.instructor.name}</b>{instructor_headline && <span>{instructor_headline}</span>}</div>
          </Link>
        </section>

        <Reviews key={course.id} target="courses" id={course.id} question="How was this course?" />
      </div>

      <aside className="buy-box" aria-label="Course enrollment">
        <div className="course-cover"><CatalogCourseCover course={course} /></div>
        <div className="buy-body">
          <strong className="shelf-price">{coursePrice(course)}</strong>
          <CourseAction key={course.id} course={course} signedIn={is_signed_in} canEnroll={can_enroll} isEnrolled={is_enrolled} />
        </div>
      </aside>
    </main>
  )
}
