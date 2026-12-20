import { ArrowLeft, ClipboardList, History } from 'lucide-react'
import { Link, Outlet, useMatch, useParams } from 'react-router-dom'
import PageState from '../../../components/PageState'
import { useData } from '../../../store/useData'
import StudentLogout from '../StudentLogout'
import Unavailable from '../Unavailable'
import './quiz.css'

// The frame of 3 pages: take the quiz, the history and the result.
// It loads the quiz one time, and the 3 pages read it with useOutletContext().
export default function QuizLayout() {
  const { quizId, attemptId } = useParams()
  const isTaking = useMatch('/quizzes/:quizId')
  const { data, loading, error, reload } = useData(`/v1/quizzes/${quizId}`)

  if (loading) return <PageState text="Loading quiz" />
  if (error) return <Unavailable title="Quiz unavailable" error={error} reload={reload} backTo="/my-courses" backText="Back to My courses" />

  const quiz = data.data
  let label = 'Attempt history'
  if (isTaking) label = 'Course quiz'
  if (attemptId) label = 'Quiz result'

  return (
    <main className="sq-page">
      <header className="sq-bar">
        <div className="sq-wrap">
          <Link className="btn quiz-back" to={`/learn/${quiz.course_id}`}><ArrowLeft size={18} aria-hidden="true" />Back to course</Link>
          <StudentLogout />
        </div>
      </header>
      <div className="sq-wrap sq-content">
        <div className="sq-heading">
          <div>
            <span className="sq-label"><ClipboardList size={16} />{label}</span>
            <h1>{quiz.title}</h1>
          </div>
          {(isTaking || attemptId) && <Link className="btn btn-ghost" to={`/quizzes/${quizId}/attempts`}><History size={18} />Attempt history</Link>}
        </div>
        <Outlet context={quiz} />
      </div>
    </main>
  )
}
