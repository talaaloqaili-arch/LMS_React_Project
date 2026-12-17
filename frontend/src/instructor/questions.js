// The shape of a question inside the test editor
export const QUESTION_TYPES = { mcq: 'Multiple choice', true_false: 'True or false', scenario: 'Scenario' }

// React needs a key for every question, also before it is saved
let lastKey = 0
export const withKey = (question) => ({ ...question, key: ++lastKey })

const OPTIONS = { mcq: ['', '', '', ''], true_false: ['True', 'False'], scenario: null }

export const emptyQuestion = (type) => ({
  type,
  text: '',
  options: OPTIONS[type],
  correct_option: type === 'scenario' ? null : 0,
  model_answer: '',
  points: type === 'scenario' ? 5 : 1,
})

// The empty options are not sent, so the number of the correct option can change
export function readyToSend({ type, text, options, correct_option, model_answer, points }) {
  const question = { type, text, options, correct_option, model_answer, points }
  if (type !== 'mcq') return question

  const isFilled = (option) => option.trim() !== ''
  return {
    ...question,
    options: options.filter(isFilled),
    correct_option: options.slice(0, correct_option).filter(isFilled).length,
  }
}
