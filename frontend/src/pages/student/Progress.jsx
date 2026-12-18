import { Link } from 'react-router-dom'
import { useStudentProgress } from './studentProgressApi'
import LearningPage from './learning/LearningPage'
import ProgressOverview from './learning/ProgressOverview'
import CourseProgressList from './learning/CourseProgressList'

export default function Progress() {
  const resource = useStudentProgress()
  return (
    <LearningPage title="My progress" resource={resource}>
      {({ summary, quizzes, courses }) => courses.length ? (
        <>
          <ProgressOverview summary={summary} quizzes={quizzes} />
          <CourseProgressList courses={courses} />
        </>
      ) : (
        <section className="page-state">
          <h2>No courses yet</h2>
          <p>Join your first course to track lessons and quiz scores here.</p>
          <Link className="btn btn-primary" to="/courses">Browse courses</Link>
        </section>
      )}
    </LearningPage>
  )
}
