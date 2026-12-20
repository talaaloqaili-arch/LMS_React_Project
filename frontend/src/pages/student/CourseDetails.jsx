import { BookOpenText, CirclePlay, Clock, Lock } from 'lucide-react'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api.js'
import Reviews from '../../community/Reviews'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData'
import { coursePrice, initialsOf } from '../../utils/format.js'
import { usePages } from '../../utils/hooks.js'
import CatalogCourseCover from './CatalogCourseCover'
import Unavailable from './Unavailable'
import './student-courses.css'

// The page of one course, before the student joins it
export default function CourseDetails() {
  const { id } = useParams()
  const { data, loading, error, reload, refresh } = useData(`/v1/courses/${id}`)
  const lessonList = usePages(data?.data.lessons ?? [])

  if (loading) return <main className="container page"><PageState text="Loading course details" /></main>
  if (error) return <Unavailable title="Course unavailable" error={error} reload={reload} backTo="/courses" backText="Back to courses" />

  const { course, summary, instructor_headline, lessons, minutes, is_enrolled } = data.data

  return (
    <main className="container page course-page student-course-details">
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

      <aside className="buy-box" aria-label="Course enrollment">
        <div className="course-cover"><CatalogCourseCover course={course} /></div>
        <div className="buy-body">
          <strong className="shelf-price">{coursePrice(course)}</strong>
          <CourseAction key={course.id} course={course} signedIn={is_signed_in} canEnroll={can_enroll} isEnrolled={is_enrolled} />
        </div>
      </aside>

      <div className="course-main">
        <section>
          <h2>About this course</h2>
          <p className="student-course-description">{course.description}</p>
        </section>

        <section>
          <h2>What is inside</h2>
          {lessons.length === 0 ? <p className="muted">No lessons have been added yet</p> : (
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
            <span className="avatar avatar-red student-course-avatar" aria-hidden="true">{initialsOf(course.instructor.name)}</span>
            <div><b>{course.instructor.name}</b>{instructor_headline && <span>{instructor_headline}</span>}</div>
          </Link>
        </section>

        <Reviews key={course.id} target="courses" id={course.id} question="How was this course?" />
      </div>

      <aside className="buy-box" aria-label="Course enrollment">
        <div className="course-cover"><CatalogCourseCover course={course} /></div>
        <div className="buy-body">
          <strong className="shelf-price">{coursePrice(course)}</strong>
          <CourseAction course={course} isEnrolled={is_enrolled} onJoined={refresh} />
        </div>
      </aside>

    </main>
  )
}

// The button changes with the user and the course: log in, join, buy or open
function CourseAction({ course, isEnrolled, onJoined }) {
  const user = useSelector((state) => state.auth.user)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bigButton = 'btn btn-primary btn-big'

  const join = async () => {
    setBusy(true)
    setError('')
    try {
      await api.post(`/v1/courses/${course.id}/enroll`)
      onJoined()
    } catch (requestError) {
      setError(requestError.message)
    }
    setBusy(false)
  }

  if (isEnrolled) return <Link className={bigButton} to={`/learn/${course.id}`}>Open course</Link>
  if (user && user.role !== 'student') return <p className="muted">Only students can join courses</p>
  if (course.price_minor > 0) return <Link className={bigButton} to={`/payment/${course.id}`}>Buy this course</Link>
  if (!user) return <Link className={bigButton} to="/login" state={{ from: `/courses/${course.id}` }}>Log in to join</Link>

  return (
    <>
      <button type="button" className={bigButton} disabled={busy} onClick={join}>{busy ? 'Joining…' : 'Join for free'}</button>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
