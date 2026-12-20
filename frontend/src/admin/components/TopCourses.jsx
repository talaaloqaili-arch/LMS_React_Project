import { formatMoney } from '../../utils/format.js'
import CourseRating from './CourseRating.jsx'

export default function TopCourses({ courses, empty = 'No courses yet.' }) {
  return (
    <section className="admin-panel" aria-label="Top courses">
      <h2>Top courses</h2>
      {courses.length === 0 ? <p>{empty}</p> : (
        <div className="admin-table-wrap" role="region" aria-label="Course rankings" tabIndex={0}>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Course</th>
                <th scope="col">Instructor</th>
                <th scope="col">Enrollments</th>
                <th scope="col">Revenue</th>
                <th scope="col">Rating</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <th scope="row">{course.title}</th>
                  <td>{course.instructor}</td>
                  <td>{course.students}</td>
                  <td>{formatMoney(course.revenue)}</td>
                  <td><CourseRating value={course.rating} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
