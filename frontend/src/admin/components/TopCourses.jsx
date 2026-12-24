// The 5 courses with the most employees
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
                <th scope="col">Learners</th>
                <th scope="col">Finished</th>
                <th scope="col">Average progress</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <th scope="row">{course.title}</th>
                  <td>{course.students}</td>
                  <td>{course.completed}</td>
                  <td>{course.average_progress}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
