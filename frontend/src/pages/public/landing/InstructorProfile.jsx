import { BookOpen, Star, Users } from 'lucide-react'
import { useParams } from 'react-router-dom'
import Reviews from '../../../community/Reviews'
import Pagination from '../../../components/Pagination'
import { useApiResource } from '../../../instructor/instructorApi'
import { usePages } from '../../../utils/hooks.js'

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

export default function InstructorProfile() {
  const { id } = useParams()
  const { data: response, loading, error, reload } = useApiResource(`/v1/instructors/${id}`)
  const data = response?.data
  const courseList = usePages(data?.courses ?? [])
  const reviewList = usePages(data?.reviews ?? [])

  if (loading) {
    return <main className="container page"><section className="page-state" role="status">Loading instructor profile…</section></main>
  }

  if (error || !data) {
    return (
      <main className="container page">
        <section className="page-state" role="alert">
          <h1>Instructor profile unavailable</h1>
          <p>{error || 'This instructor profile could not be found.'}</p>
          {error && <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>}
        </section>
      </main>
    )
  }

  const { instructor, courses, reviews } = data

  return (
    <main className="container page">
      <section className="panel profile-head">
        <div className="avatar avatar-red profile-avatar" aria-hidden="true">{initials(instructor.name)}</div>
        <div>
          <p className="tag tag-blue">Instructor</p>
          <h1>{instructor.name}</h1>
          {instructor.headline && <p className="lead">{instructor.headline}</p>}
          <div className="course-facts">
            <span><BookOpen size={16} /> {instructor.courses_count} courses</span>
            <span><Users size={16} /> {instructor.students_count} learners</span>
            <span className="stars"><Star size={16} fill="currentColor" /> <span>{instructor.rating ?? 'New'} {instructor.reviews_count > 0 && `(${instructor.reviews_count})`}</span></span>
          </div>
          {instructor.bio && <p>{instructor.bio}</p>}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Courses</h2></div>
        {courses.length === 0 ? (
          <div className="page-state"><p>No published courses yet.</p></div>
        ) : (
          <div className="course-grid">
            {courseList.shown.map((course) => (
              <article className="course-card" key={course.id}>
                <div className="course-info">
                  <span className="course-area">{course.category.name}</span>
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <div className="course-meta">
                    <span className="capital">{course.level}</span>
                    <span>{course.price_minor === 0 ? 'Free' : `${(course.price_minor / 100).toFixed(2)} ${course.currency}`}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <Pagination {...courseList.pages} />
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Student reviews</h2></div>
        <Reviews formOnly target="instructors" id={instructor.id} question="How is this instructor?" onSaved={reload} />
        {reviews.length === 0 ? (
          <div className="page-state"><p>No reviews yet.</p></div>
        ) : (
          <ul className="reviews">
            {reviewList.shown.map((review) => (
              <li key={review.id}>
                <div className="review-content">
                  <div className="review-head">
                    <strong>{review.name}</strong>
                    <span className="stars"><Star size={15} fill="currentColor" /><span>{review.rating}/5</span></span>
                  </div>
                  <p>{review.comment || 'Left a rating without a comment.'}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination {...reviewList.pages} />
      </section>
    </main>
  )
}
