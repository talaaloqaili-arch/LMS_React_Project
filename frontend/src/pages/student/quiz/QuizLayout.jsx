import { ArrowLeft, ClipboardList, History } from 'lucide-react'
import { Link, Outlet, useParams, useMatch } from 'react-router-dom'
import StudentLogout from '../StudentLogout'
import { useQuiz } from '../studentQuizApi'
import QuizState from './QuizState'
import './quiz.css'

export default function QuizLayout() {
  const { quizId, attemptId } = useParams()
  const taking = useMatch('/quizzes/:quizId')
  const resource = useQuiz(quizId)
  const quiz = resource.data
  const course = quiz ? `/learn/${quiz.course_id}` : '/my-courses'
  const history = `/quizzes/${quizId}/attempts`

  return (
    <main className="sq-page">
      <header className="sq-bar">
        <div className="sq-wrap">
          <Link className="btn quiz-back" to={course}><ArrowLeft size={18} aria-hidden="true" />{quiz ? 'Back to course' : 'My courses'}</Link>
          <StudentLogout />
        </div>
      </header>
      <div className="sq-wrap sq-content">
        <QuizState resource={resource} empty="Quiz unavailable.">
          <div className="sq-heading">
            <div>
              <span className="sq-label"><ClipboardList size={16} />{taking ? 'Course quiz' : attemptId ? 'Quiz result' : 'Attempt history'}</span>
              <h1>{quiz?.title}</h1>
            </div>
            {(taking || attemptId) && <Link className="btn btn-ghost" to={history}><History size={18} />Attempt history</Link>}
          </div>
          <Outlet key={quizId} context={quiz} />
        </QuizState>
      </div>
    </main>
  )
}
