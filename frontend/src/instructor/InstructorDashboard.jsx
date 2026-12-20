import { ArrowRight, BookOpen, Plus, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExplainNumbers from '../ai/ExplainNumbers'
import LoadError from '../components/LoadError'
import PageState from '../components/PageState'
import Pagination from '../components/Pagination'
import { useData } from '../store/useData'
import { usePages } from '../utils/hooks.js'

// null means that there are no numbers yet
const percent = (value, empty) => (value === null ? empty : `${value}%`)

// The first page of the instructor. It needs two requests: the courses, and the numbers (insights).
export default function InstructorDashboard() {
  const courses = useData('/instructor/courses')
  const insights = useData('/insights')
  const loading = courses.loading || insights.loading
  const error = courses.error || insights.error

  const reload = () => {
    courses.reload()
    insights.reload()
  }

  return (
    <>
      <header className="page-header instructor-dashboard-header">
        <h1>Dashboard</h1>
      </header>

      {loading && <PageState text="Loading dashboard" />}
      {!loading && error && <LoadError title="Could not load your dashboard" error={error} reload={reload} />}
      {courses.data && insights.data && (
        <>
          <Numbers courses={courses.data} learners={insights.data.learners} />
          <ExplainNumbers />
          <CoursesTable courses={insights.data.courses} />
          <MyCourses courses={courses.data} />
        </>
      )}
    </>
  )
}

function Numbers({ courses, learners }) {
  const published = courses.filter((course) => course.is_published).length
  const stats = [
    ['Total courses', courses.length],
    ['Published', published],
    ['Drafts', courses.length - published],
    ['Learners', learners.total],
    ['Average progress', percent(learners.average_progress, '—')],
    ['Completion rate', percent(learners.completion_rate, '—')],
  ]

  return (
    <section className="stats" aria-label="Course statistics">
      {stats.map(([label, value]) => <article className="stat" key={label}><span>{label}</span><strong>{value}</strong></article>)}
    </section>
  )
}

function CoursesTable({ courses }) {
  const newestFirst = [...courses].sort((a, b) => b.id - a.id)
  const { shown, pages } = usePages(newestFirst)

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Student performance and course ratings</h2>
        <Link className="btn btn-ghost" to="/instructor/students">View students <ArrowRight size={16} /></Link>
      </div>
      {courses.length === 0 ? <p className="muted">Course performance will appear after you create a course.</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Learners</th>
                <th>Average progress</th>
                <th>Completion rate</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((course) => (
                <tr key={course.id}>
                  <th scope="row">{course.title}</th>
                  <td>{course.enrollments}</td>
                  <td>{percent(course.average_progress, 'No data')}</td>
                  <td>{percent(course.completion_rate, 'No data')}</td>
                  <td>
                    {course.rating === null ? 'Not rated' : (
                      <span className="stars"><Star size={15} fill="currentColor" aria-hidden="true" /> <span>{course.rating.toFixed(1)} / 5</span></span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination {...pages} />
    </section>
  )
}

// The newest 5 courses
function MyCourses({ courses }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Your courses</h2>
        <Link className="btn btn-ghost" to="/instructor/courses">View all <ArrowRight size={16} /></Link>
      </div>
      {courses.length === 0 ? (
        <div className="page-state">
          <BookOpen size={28} aria-hidden="true" />
          <h2>Start with your first course</h2>
          <p>Create a course and add lessons for your learners.</p>
          <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
        </div>
      ) : (
        <div className="my-courses">
          {courses.slice(0, 5).map((course) => <CourseLink key={course.id} course={course} />)}
        </div>
      )}
    </section>
  )
}

function CourseLink({ course }) {
  return (
    <Link className="my-course" to={`/instructor/courses/${course.id}`}>
      <div className="my-course-cover">
        {course.thumbnail ? <img className="cover" src={`/storage/${course.thumbnail}`} alt="" /> : <BookOpen size={34} aria-hidden="true" />}
      </div>
      <div>
        <span className={`tag ${course.is_published ? 'tag-green' : ''}`}>
          {course.is_published ? 'Published' : 'Draft'}
        </span>
        <h3>{course.title}</h3>
        <div className="course-facts">
          <span><BookOpen size={15} /> {course.lessons_count} lessons</span>
          <span><Users size={15} /> {course.students_count} learners</span>
        </div>
      </div>
      <ArrowRight size={19} aria-hidden="true" />
    </Link>
  )
}
