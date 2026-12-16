import { Star } from 'lucide-react'
import { formatMoney } from '../format.js'

export default function TopCourses({ courses }) {
  return (
    <section className="admin-panel" aria-label="Top courses">
      <h2>Top courses</h2>
      {courses.length === 0 ? <p>No courses yet.</p> : (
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
                  <td>{course.rating === null ? 'Unrated' : (
                    <span className="admin-rating">
                      <Star size={15} fill="currentColor" aria-hidden="true" />
                      <b>{course.rating.toFixed(1)}<span className="admin-visually-hidden"> out of 5</span></b>
                    </span>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
