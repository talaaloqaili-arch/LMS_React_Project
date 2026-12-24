import { Link } from 'react-router-dom'
import { useData } from '../../../store/useData'

// The featured courses come from the database
export function FeaturedCourses({ courses }) {
  // If the admin did not mark any course as featured, show the newest courses
  const newest = useData(courses?.length === 0 ? '/v1/courses?per_page=3' : null)
  const list = (courses?.length ? courses : newest.data?.data ?? []).slice(0, 3)

  return (
    <div className="story-list">
      {list.map((course) => (
        <Link key={course.id} to={`/courses/${course.id}`}>
          <span><b>{course.title}</b><small>{course.category.name}</small></span>
          <strong className="capital">{course.level}</strong>
        </Link>
      ))}
      <Link className="btn btn-big btn-white" to="/courses">See all courses</Link>
    </div>
  )
}
