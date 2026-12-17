import { ArrowRight, BookOpen, Plus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import LogoutButton from '../auth/LogoutButton.jsx'
import { useApiResource } from './instructorApi'

export default function InstructorDashboard() {
  const { data: courses, loading, error, reload } = useApiResource('/instructor/courses')
  const courseList = Array.isArray(courses) ? courses : []
  const published = courseList.filter((course) => course.is_published).length
  const students = courseList.reduce((total, course) => total + (course.students_count || 0), 0)

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Track your courses and learner activity.</p>
        </div>
        <div className="page-actions">
          <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
          <LogoutButton className="btn btn-ghost">Log out</LogoutButton>
        </div>
      </header>

      {error ? (
        <section className="page-state" role="alert">
          <h2>Could not load your dashboard</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>
        </section>
      ) : loading ? (
        <section className="page-state" role="status">Loading dashboard…</section>
      ) : (
        <>
          <section className="stats" aria-label="Course statistics">
            <article className="stat"><span>Total courses</span><strong>{courseList.length}</strong></article>
            <article className="stat"><span>Published</span><strong>{published}</strong></article>
            <article className="stat"><span>Drafts</span><strong>{courseList.length - published}</strong></article>
            <article className="stat"><span>Course enrollments</span><strong>{students}</strong></article>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Your courses</h2>
              <Link className="btn btn-ghost" to="/instructor/courses">View all <ArrowRight size={16} /></Link>
            </div>
            {courseList.length === 0 ? (
              <div className="page-state">
                <BookOpen size={28} aria-hidden="true" />
                <h2>Start with your first course</h2>
                <p>Create a course and add lessons for your learners.</p>
                <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
              </div>
            ) : (
              <div className="my-courses">
                {courseList.slice(0, 5).map((course) => (
                  <Link className="my-course" key={course.id} to={`/instructor/courses/${course.id}`}>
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
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
