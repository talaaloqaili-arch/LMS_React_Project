import { BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import CatalogCourseCover from './CatalogCourseCover'
import LearningHeader from './learning/LearningHeader'
import PickedForYou from './PickedForYou'
import { useStudentResource } from './studentCoursesApi'
import './student-courses.css'

function EnrolledCourse({ course, progress }) {
  const percent = Math.min(100, Math.max(0, progress))
  const progressText = percent === 100 ? 'Completed' : percent === 0 ? 'Not started' : `${percent}% done`

  return (
    <li>
      <Link className="my-course student-course-row" to={`/learn/${course.id}`}>
        <div className="my-course-cover"><CatalogCourseCover course={course} /></div>
        <div>
          <span className="course-area">{course.category.name}</span>
          <h2>{course.title}</h2>
          <div className={percent === 100 ? 'progress done' : 'progress'} role="progressbar"
            aria-label={`Progress in ${course.title}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${percent}%` }} />
          </div>
          <small>{progressText}</small>
        </div>
        <span className="btn btn-ghost">{percent === 100 ? 'Review' : percent === 0 ? 'Start' : 'Continue'}</span>
      </Link>
    </li>
  )
}

export default function MyCourses() {
  const { data, loading, error, reload } = useStudentResource('/v1/me/enrollments')
  const courses = data?.data ?? []
  const { shown, pages } = usePages(courses)

  return (
    <main className="container page student-learning-page my-courses-page">
      <LearningHeader title="My courses" />
      {loading && <PageState text="Loading your courses" />}
      {error && (
        <div className="page-state">
          <p role="alert">{error}</p>
          <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>
        </div>
      )}
      {!loading && !error && (courses.length === 0 ? (
        <section className="page-state">
          <BookOpen size={32} aria-hidden="true" />
          <h2>You have no courses yet</h2>
          <p>Find a course that suits what you want to learn</p>
          <Link to="/courses" className="btn btn-primary">Browse courses</Link>
        </section>
      ) : (
        <ul className="my-courses">
          {shown.map(({ id, course, progress }) => <EnrolledCourse key={id} course={course} progress={progress} />)}
        </ul>
      ))}
      <Pagination {...pages} />
      <PickedForYou />
    </main>
  )
}
