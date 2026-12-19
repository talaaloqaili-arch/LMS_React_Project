import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import ExplainNumbers from '../../ai/ExplainNumbers.jsx'
import Pagination from '../../components/Pagination.jsx'
import { usePages } from '../../utils/hooks.js'
import AdminDataState from '../components/AdminDataState.jsx'
import AdminStats from '../components/AdminStats.jsx'
import BarList from '../components/BarList.jsx'
import ColumnChart from '../components/ColumnChart.jsx'
import CourseRating from '../components/CourseRating.jsx'
import { formatPercent, plural } from '../format.js'
import { loadAdminInsights } from '../store.js'

function CourseAnalytics({ courses }) {
  const { shown, pages } = usePages(courses)

  return (
    <section className="admin-panel">
      <h2>Courses</h2>
      {courses.length ? (
        <div className="admin-table-wrap" role="region" aria-label="Course analytics" tabIndex={0}>
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Course</th>
                <th scope="col">Enrollments</th>
                <th scope="col">Average progress</th>
                <th scope="col">Completion rate</th>
                <th scope="col">Rating</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((course) => (
                <tr key={course.id}>
                  <th scope="row">{course.title}</th>
                  <td>{course.enrollments}</td>
                  <td>
                    {course.average_progress != null && <progress max={100} value={course.average_progress} aria-label={`${course.title} average progress`} />}
                    {formatPercent(course.average_progress)}
                  </td>
                  <td>{formatPercent(course.completion_rate)}</td>
                  <td><CourseRating value={course.rating} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p>No courses yet.</p>}
      <Pagination {...pages} />
    </section>
  )
}

function AssessmentAnalytics({ quizzes, questions }) {
  const { shown, pages } = usePages(quizzes)

  return (
    <div className="admin-dashboard-columns">
      <section className="admin-panel">
        <h2>Tests</h2>
        {quizzes.length ? (
          <div className="admin-table-wrap" role="region" aria-label="Quiz analytics" tabIndex={0}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Test</th>
                  <th scope="col">Attempts</th>
                  <th scope="col">Average</th>
                  <th scope="col">Passed</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((quiz) => (
                  <tr key={quiz.id}>
                    <th scope="row">{quiz.title}<small>{quiz.course}</small></th>
                    <td>{quiz.attempts}<small>{quiz.graded_attempts} graded</small></td>
                    <td>{formatPercent(quiz.average_score)}</td>
                    <td>{formatPercent(quiz.pass_rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>No quizzes yet.</p>}
        <Pagination {...pages} />
      </section>
      <section className="admin-panel">
        <h2>Hardest questions</h2>
        <p className="admin-insight-note">Percentage of graded answers that earned full credit.</p>
        <BarList
          items={questions.map((question) => ({
            id: question.id,
            label: <>{question.text}<small>{question.quiz} · {plural(question.answers, 'answer')}</small></>,
            value: question.correct_rate,
          }))}
          maximum={100}
          formatValue={formatPercent}
          empty="A question needs at least 3 graded answers to appear here."
        />
      </section>
    </div>
  )
}

function InsightsContent({ data }) {
  const { learners, courses, quizzes, hardest_questions: questions, outcomes } = data
  const stats = [
    { label: 'Learners', value: learners.total },
    { label: 'Active in the last 30 days', value: learners.active, note: 'Learners with an enrollment updated in that period' },
    { label: 'Average progress', value: formatPercent(learners.average_progress) },
    { label: 'Completion rate', value: formatPercent(learners.completion_rate) },
  ]

  return (
    <div className="admin-dashboard admin-insights">
      <ExplainNumbers />
      <section>
        <h2>Learners</h2>
        <AdminStats items={stats} />
      </section>
      <div className="admin-dashboard-columns">
        <section className="admin-panel">
          <h2>Where learners are in their courses</h2>
          {learners.total ? (
            <>
              <p>Each learner is grouped by their average progress across enrolled courses.</p>
              <ColumnChart data={learners.distribution} categoryKey="label" valueKey="value" label="Learners" allowDecimals={false} />
            </>
          ) : <p>No learners have enrolled yet.</p>}
        </section>
        <section className="admin-panel admin-outcomes">
          <h2>Outcomes by training area</h2>
          <h3>Average test score</h3>
          <BarList items={outcomes.map((item) => ({ label: item.category, value: item.average_score }))} maximum={100} formatValue={formatPercent} empty="No training areas yet." />
          <h3>Completion rate</h3>
          <BarList items={outcomes.map((item) => ({ label: item.category, value: item.completion_rate }))} maximum={100} formatValue={formatPercent} empty="No training areas yet." />
        </section>
      </div>
      <CourseAnalytics courses={courses} />
      <AssessmentAnalytics quizzes={quizzes} questions={questions} />
    </div>
  )
}

export default function AdminInsights() {
  const dispatch = useDispatch()
  const load = useSelector((state) => state.admin.insights)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const request = dispatch(loadAdminInsights())
    return () => request.abort()
  }, [dispatch, revision])

  return (
    <>
      <header className="admin-approvals-header">
        <h1>Insights</h1>
        <p>All the courses on the platform.</p>
      </header>
      <AdminDataState status={load.status} data={load.data} error={load.error} label="insights" dashboard onRetry={() => setRevision((value) => value + 1)}>
        {(data) => <InsightsContent data={data} />}
      </AdminDataState>
    </>
  )
}
