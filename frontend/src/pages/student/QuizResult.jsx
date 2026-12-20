import { useOutletContext, useParams } from 'react-router-dom'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData'
import { usePages } from '../../utils/hooks.js'
import AnswerReview from './quiz/AnswerReview'
import ResultSummary from './quiz/ResultSummary'

// The score of one attempt, and every answer with its points
export default function QuizResult() {
  const { attemptId } = useParams()
  const quiz = useOutletContext() // it comes from QuizLayout
  const { data, loading, error, reload } = useData(`/v1/attempts/${attemptId}`)
  const result = data?.data
  const { shown, start, pages } = usePages(result?.answers ?? [])

  if (loading) return <PageState text="Loading your result" />
  if (error) return <LoadError error={error} reload={reload} />

  return (
    <section className="sq-stack">
      <ResultSummary quiz={quiz} result={result} reload={reload} />
      <h2>Your answers</h2>
      {shown.map((answer, index) => (
        <AnswerReview
          key={answer.question_id}
          answer={answer}
          question={quiz.questions.find((question) => question.id === answer.question_id)}
          number={start + index + 1}
        />
      ))}
      <Pagination {...pages} />
    </section>
  )
}
