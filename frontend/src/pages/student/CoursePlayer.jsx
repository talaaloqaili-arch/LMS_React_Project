import { useParams } from 'react-router-dom'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import Player from './Player'
import Unavailable from './Unavailable'
import './student-courses.css'

// Loads the course and its lessons. Player shows them.
export default function CoursePlayer() {
  const { id } = useParams()
  const { data, loading, error, reload } = useData(`/v1/courses/${id}/player`)

  if (loading) return <PageState text="Loading course" />
  if (error) return <Unavailable title="Course player unavailable" error={error} reload={reload} backTo="/my-courses" backText="Back to My courses" />
  return <Player data={data.data} />
}
