import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../../community/community.css'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import { coursePrice } from '../../utils/format.js'
import CatalogCourseCover from './CatalogCourseCover'

// Three courses that the AI chose for this student, with a reason for each one
export default function PickedForYou() {
  const { data, loading } = useData('/v1/me/recommendations')
  const picks = data?.data ?? []

  if (!loading && picks.length === 0) return null

  return (
    <section className="picks">
      <h2><Sparkles size={22} aria-hidden="true" /> Picked for you</h2>
      {loading ? <PageState text="Choosing courses for you" /> : (
        <ul className="course-grid">
          {picks.map(({ course, reason }) => (
            <li key={course.id}>
              <p className="pick-reason">{reason}</p>
              <Link className="course-card" to={`/courses/${course.id}`}>
                <div className="course-cover"><CatalogCourseCover course={course} /></div>
                <div className="course-info">
                  <span className="course-area">{course.category.name}</span>
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                </div>
                <div className="shelf-label">
                  <strong className="shelf-price">{coursePrice(course)}</strong>
                  <span className="shelf-details capital">{course.level}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
