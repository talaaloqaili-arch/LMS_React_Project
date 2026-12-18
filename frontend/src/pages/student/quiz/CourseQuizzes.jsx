import { ClipboardList } from 'lucide-react'
import { useCourseQuizzes } from '../studentQuizApi'
import QuizState from './QuizState'
import CourseQuizRow from './CourseQuizRow'
import './quiz.css'

export default function CourseQuizzes({ courseId }) {
  const quizzes = useCourseQuizzes(courseId)
  return (
    <section className="sq-courses" aria-label="Course quizzes">
      <h2><ClipboardList size={21} /> Course quizzes</h2>
      <QuizState resource={quizzes} empty="No quizzes have been added yet.">
        {quizzes.data?.map(quiz => <CourseQuizRow key={quiz.id} quiz={quiz} />)}
      </QuizState>
    </section>
  )
}
