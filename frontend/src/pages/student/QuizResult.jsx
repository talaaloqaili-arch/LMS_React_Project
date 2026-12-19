import { useOutletContext, useParams } from 'react-router-dom'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import { useQuizResult } from './studentQuizApi'
import QuizState from './quiz/QuizState'
import ResultSummary from './quiz/ResultSummary'
import AnswerReview from './quiz/AnswerReview'

export default function QuizResult() {
  const { attemptId } = useParams()
  const quiz = useOutletContext()
  const resource = useQuizResult(attemptId)
  const result = resource.data
  const { shown, start, pages } = usePages(result?.answers ?? [])
  const questions = new Map(quiz.questions.map(q => [q.id, q]))
  return (
    <QuizState resource={resource} empty="No result available.">
      {result?.quiz_id === quiz.id ? (
        <section className="sq-stack">
          <ResultSummary quiz={quiz} result={result} reload={resource.reload} />
          <h2>Your answers</h2>
          {result.answers.length === 0 && <p className="sq-state">No answers were recorded.</p>}
          {shown.map((answer, i) => <AnswerReview key={answer.question_id} answer={answer}
            question={questions.get(answer.question_id)} number={start + i + 1} />)}
          <Pagination {...pages} />
        </section>
      ) : <p role="alert">This attempt belongs to a different quiz.</p>}
    </QuizState>
  )
}
