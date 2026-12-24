import { Link } from 'react-router-dom'
import AiPanel from '../../ai/AiPanel.jsx'
import '../../community/community.css'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import CatalogCourseCover from './CatalogCourseCover'
import ShelfLabel from './ShelfLabel'

// Three courses that the AI chose for this student, with a reason for each one
export default function PickedForYou() {
  const { data, loading } = useData('/v1/me/recommendations')
  const picks = data?.data ?? []

  if (!loading && picks.length === 0) return null

  return (
    <AiPanel className="picks-panel" title="Picked for you" text="Three courses that the AI chose from what you learn now and what you finished.">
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
                <ShelfLabel course={course} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AiPanel>
  )
}
