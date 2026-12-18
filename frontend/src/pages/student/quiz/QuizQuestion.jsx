import { Check } from 'lucide-react'

export default function QuizQuestion({ question, number, value, onChange, disabled }) {
  const { id, options, text, type, points } = question
  return (
    <fieldset id={`question-${id}`} className="sq-card sq-question" disabled={disabled} aria-labelledby={`prompt-${id}`}>
      <div className="sq-meta">
        <span className="sq-label">Question {number}</span>
        <small>{points} {points === 1 ? 'point' : 'points'}</small>
      </div>
      <h2 id={`prompt-${id}`}>{text}</h2>
      {type === 'scenario' ? (
        <>
          <textarea aria-labelledby={`prompt-${id}`} placeholder="Write your answer here…" maxLength={3000}
            rows={5} required value={value ?? ''} onChange={e => onChange(e.target.value)} />
          <div className="sq-meta"><small>Reviewed by your instructor</small><small>{value?.length ?? 0}/3000</small></div>
        </>
      ) : options.map((option, index) => (
        <label key={index} className="sq-option">
          <input type="radio" name={`answer-${id}`} checked={value === index} required onChange={() => onChange(index)} />
          <span aria-hidden="true">{String.fromCharCode(65 + index)}</span>
          <strong>{option}</strong>
          {value === index && <Check size={19} aria-hidden="true" />}
        </label>
      ))}
    </fieldset>
  )
}
