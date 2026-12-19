import { Link, useOutletContext } from 'react-router-dom'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import { useQuizHistory } from './studentQuizApi'
import QuizState from './quiz/QuizState'
import AttemptRow from './quiz/AttemptRow'

export default function QuizHistory() {
  const quiz = useOutletContext()
  const history = useQuizHistory(quiz.id)
  const { shown, start, pages } = usePages(history.data ?? [])
  return (
    <section className="sq-stack">
      <div className="sq-meta">
        <h2>My attempts</h2>
        {quiz.questions.length > 0 && <Link className="btn btn-primary" to={`/quizzes/${quiz.id}`}>Take quiz</Link>}
      </div>
      <QuizState resource={history} empty="No attempts yet. Your results will appear here after you submit the quiz.">
        {shown.map((attempt, i) => <AttemptRow key={attempt.id} attempt={attempt} number={history.data.length - start - i} />)}
      </QuizState>
      <Pagination {...pages} />
    </section>
  )
}
