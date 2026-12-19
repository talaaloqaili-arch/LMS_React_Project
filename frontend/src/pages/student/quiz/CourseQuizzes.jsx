import { ClipboardList } from 'lucide-react'
import Pagination from '../../../components/Pagination'
import { usePages } from '../../../utils/hooks.js'
import { useCourseQuizzes } from '../studentQuizApi'
import QuizState from './QuizState'
import CourseQuizRow from './CourseQuizRow'
import './quiz.css'

export default function CourseQuizzes({ courseId }) {
  const quizzes = useCourseQuizzes(courseId)
  const { shown, pages } = usePages(quizzes.data ?? [])
  return (
    <section className="sq-courses" aria-label="Course quizzes">
      <h2><ClipboardList size={21} /> Course quizzes</h2>
      <QuizState resource={quizzes} empty="No quizzes have been added yet.">
        {shown.map(quiz => <CourseQuizRow key={quiz.id} quiz={quiz} />)}
      </QuizState>
      <Pagination {...pages} />
    </section>
  )
}
