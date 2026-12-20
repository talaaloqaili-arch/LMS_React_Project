import { useState } from 'react'
import { api } from '../api.js'
import StarsInput from './StarsInput'

// target: "courses" or "instructors". mine: the old review of this student, or null.
export default function ReviewForm({ target, id, mine, question, onSaved }) {
  const [rating, setRating] = useState(mine?.rating ?? 0)
  const [comment, setComment] = useState(mine?.comment ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      await api.put(`/v1/${target}/${id}/review`, { rating, comment: comment.trim() || null })
      setSaved(true)
      onSaved()
    } catch (requestError) {
      setError(requestError.message)
    }
    setBusy(false)
  }

  return (
    <form className="review-form" onSubmit={submit}>
      <b>{question}</b>
      <StarsInput value={rating} onChange={setRating} />
      <textarea rows="3" maxLength="1000" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What helped you? What was missing?" aria-label="Your review" />
      <button className="btn btn-primary" disabled={!rating || busy}>{busy ? 'Saving…' : mine ? 'Update review' : 'Save review'}</button>
      {error && <p className="form-error" role="alert">{error}</p>}
      <p role="status">{saved && 'Your review is saved. Thank you!'}</p>
    </form>
  )
}
