import { ArrowRight, BookOpen, Plus, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ExplainNumbers from '../ai/ExplainNumbers'
import Pagination from '../components/Pagination'
import { useCourseData } from '../store/useCourseData'
import { usePages } from '../utils/hooks.js'
import { useApiResource } from './instructorApi'

export default function InstructorDashboard() {
  const { data: courses, loading, error, reload } = useCourseData('/instructor/courses')
  const {
    data: insights,
    loading: insightsLoading,
    error: insightsError,
    reload: reloadInsights,
  } = useApiResource('/insights')
  const courseList = Array.isArray(courses) ? courses : []
  const { shown, pages } = usePages(courseList)
  const published = courseList.filter((course) => course.is_published).length
  const courseInsights = new Map((insights?.courses || []).map((course) => [course.id, course]))

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Track your courses and learner activity.</p>
        </div>
        <div className="page-actions">
          <Link className="btn btn-primary" to="/instructor/courses/new"><Plus size={18} /> Create a course</Link>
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
            <article className="stat"><span>Learners</span><strong>{insightsLoading ? '…' : insights?.learners.total ?? '—'}</strong></article>
            <article className="stat"><span>Average progress</span><strong>{insightsLoading ? '…' : insights?.learners.average_progress == null ? '—' : `${insights.learners.average_progress}%`}</strong></article>
            <article className="stat"><span>Completion rate</span><strong>{insightsLoading ? '…' : insights?.learners.completion_rate == null ? '—' : `${insights.learners.completion_rate}%`}</strong></article>
          </section>

          <ExplainNumbers />

          <section className="panel">
            <div className="panel-head">
              <h2>Student performance and course ratings</h2>
              <Link className="btn btn-ghost" to="/instructor/students">View students <ArrowRight size={16} /></Link>
            </div>
            {insightsError ? (
              <div className="page-state" role="alert">
                <p>{insightsError}</p>
                <button type="button" className="btn btn-ghost" onClick={reloadInsights}>Try again</button>
              </div>
            ) : insightsLoading ? (
              <p className="page-state" role="status">Loading student performance…</p>
            ) : courseList.length === 0 ? (
              <p className="muted">Course performance will appear after you create a course.</p>
            ) : (
              <div className="table-wrap" role="region" aria-label="Student performance and course ratings" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Course</th>
                      <th scope="col">Learners</th>
                      <th scope="col">Average progress</th>
                      <th scope="col">Completion rate</th>
                      <th scope="col">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((course) => {
                      const analytics = courseInsights.get(course.id)
                      return (
                        <tr key={course.id}>
                          <th scope="row">{course.title}</th>
                          <td>{analytics?.enrollments ?? 0}</td>
                          <td>
                            {analytics?.average_progress == null
                              ? 'No data'
                              : `${analytics.average_progress}%`}
                          </td>
                          <td>
                            {analytics?.completion_rate == null
                              ? 'No data'
                              : `${analytics.completion_rate}%`}
                          </td>
                          <td>
                            {analytics?.rating == null ? (
                              'Not rated'
                            ) : (
                              <span className="stars">
                                <Star size={15} fill="currentColor" aria-hidden="true" />
                                <span>{analytics.rating.toFixed(1)} / 5</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {!insightsLoading && !insightsError && <Pagination {...pages} />}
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
