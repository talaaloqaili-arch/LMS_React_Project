import { Users } from 'lucide-react'
import { useState } from 'react'
import Pagination from '../components/Pagination'
import { usePages, useTitle } from '../utils/hooks.js'
import { useApiResource } from './instructorApi'
import StudentDetails from './StudentDetails'
import StudentProgress from './StudentProgress'

export default function Students() {
  useTitle('Students')
  const { data: students, loading, error, reload } = useApiResource('/instructor/students')
  const studentList = Array.isArray(students) ? students : []

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Students</h1>
          <p>See how every student is doing in your courses.</p>
        </div>
      </header>

      {error ? (
        <section className="page-state" role="alert">
          <h2>Could not load your students</h2>
          <p>{error}</p>
          <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
        </section>
      ) : loading ? (
        <section className="page-state" role="status">Loading students…</section>
      ) : studentList.length === 0 ? (
        <section className="page-state">
          <Users size={30} aria-hidden="true" />
          <h2>No students yet</h2>
          <p>They appear here when they join one of your courses.</p>
        </section>
      ) : (
        <StudentsTable students={studentList} />
      )}
    </>
  )
}

function StudentsTable({ students }) {
  const [search, setSearch] = useState('')
  const [courseId, setCourseId] = useState('')
  const [opened, setOpened] = useState(null)

  const courses = [...new Map(students.map((student) => [student.course_id, student.course]))]
  const text = search.trim().toLowerCase()
  const found = students.filter((student) =>
    (!courseId || student.course_id === Number(courseId))
    && (student.name.toLowerCase().includes(text) || student.email.toLowerCase().includes(text)),
  )
  const { shown, pages } = usePages(found, { resetKey: `${courseId} ${text}` })

  return (
    <section className="panel" aria-label="Your students">
      <div className="table-filters">
        <input type="search" placeholder="Search by name or email" aria-label="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Course" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
          <option value="">All courses</option>
          {courses.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </div>

      {found.length === 0 ? (
        <p className="muted" role="status">No student matches this search.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Student</th><th>Course</th><th>Progress</th><th>Average score</th><th aria-label="Details" /></tr>
            </thead>
            <tbody>
              {shown.map((student) => (
                <tr key={student.id}>
                  <td><strong>{student.name}</strong></td>
                  <td>{student.course}</td>
                  <td className="cell-progress"><StudentProgress value={student.progress} done={Boolean(student.completed_at)} /></td>
                  <td>{student.average_score === null ? 'No test yet' : `${student.average_score}%`}</td>
                 
                  <td className="right">
                    <button className="btn btn-ghost" type="button" aria-label={`Details of ${student.name}`} onClick={() => setOpened(student)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination {...pages} />

      {opened && <StudentDetails id={opened.student_id} name={opened.name} onClose={() => setOpened(null)} />}
    </section>
  )
}
