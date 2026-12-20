import { Link } from 'react-router-dom'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import CourseProgressList from './learning/CourseProgressList'
import LearningHeader from './learning/LearningHeader'
import ProgressOverview from './learning/ProgressOverview'

// How far the student is in every course, and the average of the quizzes
export default function Progress() {
  const { data, loading, error, reload } = useData('/v1/student/progress')
  const progress = data?.data // { summary, quizzes, courses }

  return (
    <main className="container page student-learning-page">
      <LearningHeader title="My progress" />
      {loading && <PageState text="Loading my progress" />}
      {error && <LoadError error={error} reload={reload} />}
      {progress?.courses.length === 0 && (
        <section className="page-state">
          <h2>No courses yet</h2>
          <p>Join your first course to track lessons and quiz scores here</p>
          <Link className="btn btn-primary" to="/courses">Browse courses</Link>
        </section>
      )}
      {progress?.courses.length > 0 && (
        <>
          <ProgressOverview summary={progress.summary} quizzes={progress.quizzes} />
          <CourseProgressList courses={progress.courses} />
        </>
      )}
    </main>
  )
}
