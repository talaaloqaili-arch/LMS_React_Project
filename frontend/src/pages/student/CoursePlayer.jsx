import { Link, useParams } from 'react-router-dom'
import PageState from '../../components/PageState'
import StudentLogout from './StudentLogout'
import { useCoursePlayer } from './studentCoursesApi'
import Player from './Player'
import './student-courses.css'

export default function CoursePlayer() {
  const { id } = useParams()
  const valid = /^[1-9][0-9]*$/.test(id)
  const { data, loading, error, reload } = useCoursePlayer(valid ? id : null)

  if (loading) return <PageState text="Loading course" />
  if (!data?.data) return (
    <main className="container page page-state">
      <h1>Course player unavailable</h1>
      {error && <p role="alert">{error}</p>}
      {valid && <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>}
      <Link to="/my-courses">Back to My courses</Link>
      <StudentLogout />
    </main>
  )

  return <Player key={id} data={data.data} />
}
