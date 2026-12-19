import { Link } from 'react-router-dom'
import { initialsOf, plural } from '../../../admin/format.js'
import { useCourseData } from '../../../store/useCourseData'
import { coursePrice } from '../../student/studentCoursesApi'

// Both lists come from the database
export function FeaturedCourses({ courses }) {
  // If the admin did not mark any course as featured, show the newest courses
  const newest = useCourseData(courses?.length === 0 ? '/v1/courses?per_page=3' : null)
  const list = (courses?.length ? courses : newest.data?.data ?? []).slice(0, 3)

  return (
    <div className="story-list">
      {list.map((course) => (
        <Link key={course.id} to={`/courses/${course.id}`}>
          <span><b>{course.title}</b><small>{course.category.name}, {course.instructor.name}</small></span>
          <strong>{coursePrice(course)}</strong>
        </Link>
      ))}
      <Link className="btn btn-big btn-white" to="/courses">See all courses</Link>
    </div>
  )
}

export function TopInstructors({ instructors }) {
  return (
    <div className="story-list">
      {(instructors ?? []).slice(0, 3).map((person) => (
        <Link key={person.id} to={`/instructors/${person.id}`}>
          <span className="story-initials" aria-hidden="true">{initialsOf(person.name)}</span>
          <span><b>{person.name}</b><small>{plural(person.published_courses_count, 'course')}</small></span>
        </Link>
      ))}
      <Link className="btn btn-big btn-white" to="/register?role=instructor">Teach with us</Link>
    </div>
  )
}
