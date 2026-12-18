import { Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import robot from '../assets/scenes/robot.webp'
import { askAssistant } from './aiRequests.js'

// The AI study assistant. It answers only from the lessons of this course.
export default function Assistant({ courseId, lessonTitle }) {
  const dispatch = useDispatch()
  const [chat, setChat] = useState([]) // [{ role: 'user' or 'model', text }]
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const box = useRef(null)

  // Shows the last message
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight
  }, [chat, busy])

  const ask = async (text) => {
    const question = text.trim()
    if (!question || busy) return
    setMessage('')
    setError('')
    setBusy(true)
    setChat([...chat, { role: 'user', text: question }])
    // The AI gets the last messages too, so it understands "explain more"
    const result = await dispatch(askAssistant({ courseId, message: question, history: chat.slice(-10) }))
    setBusy(false)
    if (askAssistant.rejected.match(result)) {
      setChat(chat)
      setMessage(question)
      setError(result.payload.message)
    } else {
      setChat([...chat, { role: 'user', text: question }, { role: 'model', text: result.payload }])
    }
  }

  const ideas = [`Explain "${lessonTitle}" in simple words`, 'Give me an example from a real store', 'Ask me a question to check what I understood']

  return (
    <div className="assistant">
      <div className="chat" aria-live="polite" ref={box}>
        {chat.length === 0 && (
          <div className="chat-start">
            <img src={robot} alt="" width="120" />
            <h3>Stuck on something?</h3>
            <p>Ask about any lesson in this course.</p>
            <div className="chips">{ideas.map((idea) => <button key={idea} type="button" disabled={busy} onClick={() => ask(idea)}>{idea}</button>)}</div>
          </div>
        )}
        {chat.map((item, index) => <p key={index} className={`bubble bubble-${item.role}`}>{item.text}</p>)}
        {busy && <p className="bubble bubble-model typing" role="status" aria-label="Writing an answer"><i /><i /><i /></p>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); ask(message) }}>
        <input value={message} onChange={(event) => setMessage(event.target.value)} maxLength="1000" placeholder="Type your question" aria-label="Your question" />
        <button className="btn btn-primary" disabled={!message.trim() || busy}><Send size={16} aria-hidden="true" /> Ask</button>
      </form>
    </div>
  )
}
