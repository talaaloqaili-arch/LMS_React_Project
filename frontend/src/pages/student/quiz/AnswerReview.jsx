export default function AnswerReview({ answer, question, number }) {
  const response = answer.text_answer ?? question?.options?.[answer.selected_option]
  return (
    <article className="sq-card sq-review">
      <div className="sq-meta">
        <span className="sq-label">Question {number}</span>
        <b>{answer.points == null ? 'Awaiting review' : `${answer.points} / ${question?.points ?? '–'} pts`}</b>
      </div>
      <h3>{question?.text ?? 'Question unavailable'}</h3>
      <p>{response ?? 'No answer recorded'}</p>
      {answer.feedback && <div className="sq-feedback"><b>Instructor feedback</b><p>{answer.feedback}</p></div>}
    </article>
  )
}
