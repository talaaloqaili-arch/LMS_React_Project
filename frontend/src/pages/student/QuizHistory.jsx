import { Link, useOutletContext } from 'react-router-dom'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData'
import { usePages } from '../../utils/hooks.js'
import AttemptRow from './quiz/AttemptRow'

// All the times that the student took this quiz. The newest one is first.
export default function QuizHistory() {
  const quiz = useOutletContext() // it comes from QuizLayout
  const { data, loading, error, reload } = useData(`/v1/quizzes/${quiz.id}/attempts`)
  const attempts = data?.data ?? []
  const { shown, start, pages } = usePages(attempts)

  return (
    <section className="sq-stack">
      <div className="sq-meta">
        <h2>My attempts</h2>
        {quiz.questions.length > 0 && <Link className="btn btn-primary" to={`/quizzes/${quiz.id}`}>Take quiz</Link>}
      </div>
      {loading && <PageState text="Loading your attempts" />}
      {error && <LoadError error={error} reload={reload} />}
      {data && attempts.length === 0 && <p className="sq-state">No attempts yet. Your results will appear here after you submit the quiz.</p>}
      {shown.map((attempt, index) => <AttemptRow key={attempt.id} attempt={attempt} number={attempts.length - start - index} />)}
      <Pagination {...pages} />
    </section>
  )
}
