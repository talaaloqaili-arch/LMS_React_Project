import { Users } from 'lucide-react'
import { useState } from 'react'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData.js'
import { usePages, useTitle } from '../../utils/hooks.js'
import StudentDetails from './StudentDetails'
import StudentProgress from './StudentProgress'

// The progress of every employee in every course. The search and the filter work in the browser, without the backend.
export default function Students() {
  useTitle('Learner progress')
  const { data: students, loading, error, reload } = useData('/admin/students')

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Learner progress</h1>
          <p>See how every employee is doing in every course.</p>
        </div>
      </header>

      {loading && <PageState text="Loading students" />}
      {error && <LoadError title="Could not load your students" error={error} reload={reload} />}
      {students?.length === 0 && (
        <section className="page-state">
          <Users size={30} aria-hidden="true" />
          <h2>No students yet</h2>
          <p>They appear here when they join one of your courses.</p>
        </section>
      )}
      {students?.length > 0 && <StudentsTable students={students} />}
    </>
  )
}

function StudentsTable({ students }) {
  const [search, setSearch] = useState('')
  const [courseId, setCourseId] = useState('')
  const [opened, setOpened] = useState(null) // the student in the details window

  // The courses for the select, each one only one time: { 5: 'Refunds and returns' }
  const courses = {}
  for (const student of students) courses[student.course_id] = student.course

  const found = students.filter((student) => {
    const isInCourse = courseId === '' || student.course_id === Number(courseId)
    const nameAndEmail = `${student.name} ${student.email}`.toLowerCase()
    return isInCourse && nameAndEmail.includes(search.trim().toLowerCase())
  })
  const { shown, pages } = usePages(found)

  return (
    <section className="panel" aria-label="Your students">
      <div className="table-filters">
        <input type="search" placeholder="Search by name or email" aria-label="Search by name or email" value={search} onChange={(event) => { setSearch(event.target.value); pages.onChange(1) }} />
        <select aria-label="Course" value={courseId} onChange={(event) => { setCourseId(event.target.value); pages.onChange(1) }}>
          <option value="">All courses</option>
          {Object.entries(courses).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </div>

      {found.length === 0 ? (
        <p className="muted" role="status">No employee matches this search.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Employee</th><th>Course</th><th>Progress</th><th>Average score</th><th aria-label="Details" /></tr>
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
