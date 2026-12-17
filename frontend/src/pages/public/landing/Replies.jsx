import { useState } from 'react'
import { playAnswer } from '../../../utils/sounds.js'
import { CUSTOMERS } from './story'

// The visitor answers a customer, and the 3D customer reacts
export default function Replies({ customer, onMood, onNext }) {
  const [choice, setChoice] = useState(null)
  const { replies } = CUSTOMERS[customer]
  const answer = choice === null ? null : replies[choice]
  const isGood = answer?.[1] === 2

  const choose = (index) => {
    setChoice(index)
    onMood(replies[index][1])
    playAnswer(replies[index][1] === 2)
  }

  return (
    <div className="story-replies">
      {replies.map(([text], index) => (
        <button key={text} type="button" className={choice === index ? (isGood ? 'good' : 'bad') : ''} aria-pressed={choice === index} onClick={() => choose(index)}>{text}</button>
      ))}
      <div className="reply-note" aria-live="polite">
        {answer ? (
          <>
            <p>{answer[2]}</p>
            <button type="button" className="btn btn-primary" onClick={onNext}>Next customer</button>
          </>
        ) : <p>Choose a reply and watch the face.</p>}
      </div>
    </div>
  )
}
