import { ClipboardList } from 'lucide-react'
import LoadError from '../../../components/LoadError'
import Pagination from '../../../components/Pagination'
import { useData } from '../../../store/useData'
import { usePages } from '../../../utils/hooks.js'
import CourseQuizRow from './CourseQuizRow'
import './quiz.css'

// The quizzes of the course, under the lesson
export default function CourseQuizzes({ courseId }) {
  const { data, loading, error, reload } = useData(`/v1/courses/${courseId}/quizzes`)
  const quizzes = data?.data ?? []
  const { shown, pages } = usePages(quizzes)

  return (
    <section className="sq-courses" aria-label="Course quizzes">
      <h2><ClipboardList size={21} /> Course quizzes</h2>
      {loading && <p className="sq-state" role="status">Loading…</p>}
      {error && <LoadError error={error} reload={reload} />}
      {data && quizzes.length === 0 && <p className="sq-state">No quizzes have been added yet.</p>}
      {shown.map((quiz) => <CourseQuizRow key={quiz.id} quiz={quiz} />)}
      <Pagination {...pages} />
    </section>
  )
}
