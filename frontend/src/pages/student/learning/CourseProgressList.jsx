import { useState } from 'react'
import CourseProgressRow from './CourseProgressRow'

const filters = {
  'All courses': () => true,
  'In progress': course => course.progress > 0 && course.progress < 100,
  Completed: course => course.progress === 100,
  'Not started': course => course.progress === 0,
}

export default function CourseProgressList({ courses }) {
  const [filter, setFilter] = useState('All courses')
  const visible = courses.filter(filters[filter])
  return (
    <section>
      <div className="lr-section">
        <h2>Course progress</h2>
        <select aria-label="Filter courses by progress" value={filter} onChange={event => setFilter(event.target.value)}>
          {Object.keys(filters).map(label => <option key={label}>{label}</option>)}
        </select>
      </div>
      {visible.length ? (
        <ul className="lr-courses">
          {visible.map(course => <CourseProgressRow key={course.id} course={course} />)}
        </ul>
      ) : <p className="page-state" role="status">No courses match this filter.</p>}
    </section>
  )
}
