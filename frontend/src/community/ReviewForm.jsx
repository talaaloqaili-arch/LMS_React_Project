import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { saveReview } from '../store/coursesSlice'
import StarsInput from './StarsInput'

// target: "courses" or "instructors". mine: the old review of this student, or null.
export default function ReviewForm({ target, id, mine, question, onSaved }) {
  const dispatch = useDispatch()
  const [rating, setRating] = useState(mine?.rating ?? 0)
  const [comment, setComment] = useState(mine?.comment ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState({ error: '', done: '' })

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    const result = await dispatch(saveReview({ target, id, rating, comment: comment.trim() || null }))
    setBusy(false)
    if (saveReview.rejected.match(result)) return setMessage({ error: result.payload.message, done: '' })
    setMessage({ error: '', done: 'Your review is saved. Thank you!' })
    onSaved?.()
  }

  return (
    <form className="review-form" onSubmit={submit}>
      <b>{question}</b>
      <StarsInput value={rating} onChange={setRating} />
      <textarea rows="3" maxLength="1000" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What helped you? What was missing?" aria-label="Your review" />
      <button className="btn btn-primary" disabled={!rating || busy}>{busy ? 'Saving…' : mine ? 'Update review' : 'Save review'}</button>
      {message.error && <p className="form-error" role="alert">{message.error}</p>}
      <p role="status">{message.done}</p>
    </form>
  )
}
