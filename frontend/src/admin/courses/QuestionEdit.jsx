import { Trash2 } from 'lucide-react'
import Field from '../../components/Field.jsx'
import { QUESTION_TYPES } from './questions.js'

// One question of the test. "locked" means that nobody can change it.
export default function QuestionEdit({ question, number, locked, onChange, onRemove }) {
  const { key, type, text, options, correct_option, model_answer, points } = question
  const isScenario = type === 'scenario'

  const changeOption = (index, value) => onChange({ options: options.map((option, i) => (i === index ? value : option)) })

  return (
    <fieldset className="panel question-edit" disabled={locked} aria-label={`Question ${number}`}>
      <div className="panel-head">
        <h2>{number}. {QUESTION_TYPES[type]}</h2>
        <label className="points">Points <input type="number" required min="1" max="100" value={points} onChange={(event) => onChange({ points: event.target.value })} /></label>
        {!locked && <button className="icon-btn" type="button" onClick={onRemove} aria-label={`Delete question ${number}`}><Trash2 size={18} /></button>}
      </div>

      <Field label={isScenario ? 'Situation and question' : 'Question'} as="textarea" rows="2" required maxLength="3000" value={text} onChange={(event) => onChange({ text: event.target.value })} />

      {!isScenario && (
        <fieldset className="option-edit">
          <legend>Options. Select the correct one.</legend>
          {options.map((option, index) => (
            <label key={index} className={correct_option === index ? 'on' : ''}>
              <input type="radio" name={`correct-${key}`} checked={correct_option === index} onChange={() => onChange({ correct_option: index })} aria-label={`Option ${index + 1} is correct`} />
              <input
                type="text"
                aria-label={`Option ${index + 1}`}
                placeholder={index < 2 ? `Option ${index + 1}` : `Option ${index + 1} (optional)`}
                value={option}
                readOnly={type === 'true_false'}
                required={index < 2 || correct_option === index}
                maxLength="500"
                onChange={(event) => changeOption(index, event.target.value)}
              />
            </label>
          ))}
        </fieldset>
      )}

      <Field
        label={isScenario ? 'Ideal answer' : 'Explanation'}
        as="textarea"
        rows="2"
        maxLength="3000"
        value={model_answer ?? ''}
        onChange={(event) => onChange({ model_answer: event.target.value })}
        hint={isScenario ? 'You and the AI use it in the Grading page.' : 'Why this answer is correct.'}
      />
    </fieldset>
  )
}
