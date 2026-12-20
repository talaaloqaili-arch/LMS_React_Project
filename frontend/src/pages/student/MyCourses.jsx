import { BookOpen, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData'
import { usePages } from '../../utils/hooks.js'
import CatalogCourseCover from './CatalogCourseCover'
import LearningHeader from './learning/LearningHeader'
import PickedForYou from './PickedForYou'
import RateCourse from './RateCourse'
import './student-courses.css'

// The courses that the student joined
export default function MyCourses() {
  const { data, loading, error, reload } = useData('/v1/me/enrollments')
  const { shown, pages } = usePages(data?.data ?? [])
  const [rated, setRated] = useState(null) // the course in the rating window

  return (
    <main className="container page student-learning-page my-courses-page">
      <LearningHeader title="My courses" />
      {loading && <PageState text="Loading your courses" />}
      {error && <LoadError error={error} reload={reload} />}
      {data?.data.length === 0 && (
        <section className="page-state">
          <BookOpen size={32} aria-hidden="true" />
          <h2>You have no courses yet</h2>
          <p>Find a course that suits what you want to learn</p>
          <Link to="/courses" className="btn btn-primary">Browse courses</Link>
        </section>
      )}
      <ul className="my-courses">
        {shown.map(({ id, course, progress }) => <EnrolledCourse key={id} course={course} progress={progress} onRate={setRated} />)}
      </ul>
      <Pagination {...pages} />
      <PickedForYou />
      {rated && <RateCourse course={rated} onClose={() => setRated(null)} />}
    </main>
  )
}

function EnrolledCourse({ course, progress, onRate }) {
  let text = `${progress}% done`
  let button = 'Continue'
  if (progress === 0) [text, button] = ['Not started', 'Start']
  if (progress === 100) [text, button] = ['Completed', 'Open course']

  return (
    <li>
      <article className="my-course student-course-row">
        <div className="my-course-cover"><CatalogCourseCover course={course} /></div>
        <div>
          <span className="course-area">{course.category.name}</span>
          <h2>{course.title}</h2>
          <div className={progress === 100 ? 'progress done' : 'progress'} role="progressbar"
            aria-label={`Progress in ${course.title}`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <small>{text}</small>
        </div>
        <footer className="my-course-actions">
          {/* This link covers the whole card, so a click anywhere opens the course */}
          <Link className="btn my-course-open" to={`/learn/${course.id}`} aria-label={`${button}: ${course.title}`}>{button}</Link>
          {progress === 100 && (
            <button className="btn my-course-rate" type="button" onClick={() => onRate(course)}>
              <Star size={17} aria-hidden="true" /> Rate this course
            </button>
          )}
        </footer>
      </article>
    </li>
  )
}
