import { ChevronDown, MessagesSquare, Sparkles } from 'lucide-react'
import { useState } from 'react'
import Assistant from '../ai/Assistant'
import Board from './Board'
import './community.css'

const TOOLS = [
  ['assistant', 'Study assistant', 'Ask the AI about the lessons', Sparkles],
  ['board', 'Q&A board', 'Ask the training team', MessagesSquare],
]

// Under the lesson: ask the AI, or ask the admin and the other learners.
// Both are closed at first, so the lesson has the whole page. A click opens one, a second click closes it.
export default function CourseHelp({ courseId, lessonTitle }) {
  const [open, setOpen] = useState(null)
  const [usedAssistant, setUsedAssistant] = useState(false) // after the first open, the chat stays in the page

  const toggle = (id) => {
    if (id === 'assistant') setUsedAssistant(true)
    setOpen(open === id ? null : id)
  }

  return (
    <section className="course-help" aria-label="Help">
      <div className="help-buttons">
        {TOOLS.map(([id, label, note, Icon]) => (
          <button key={id} type="button" className={open === id ? 'on' : ''} aria-expanded={open === id} aria-controls={`help-${id}`} onClick={() => toggle(id)}>
            <span className="help-icon"><Icon size={20} aria-hidden="true" /></span>
            <span className="help-text"><b>{label}</b><small>{note}</small></span>
            <ChevronDown className="help-arrow" size={20} aria-hidden="true" />
          </button>
        ))}
      </div>
      {/* The chat is hidden, not removed, so the answers are not lost when it closes */}
      {usedAssistant && (
        <div id="help-assistant" className="help-panel" hidden={open !== 'assistant'}>
          <Assistant courseId={courseId} lessonTitle={lessonTitle} />
        </div>
      )}
      {open === 'board' && <div id="help-board" className="help-panel"><Board courseId={courseId} /></div>}
    </section>
  )
}
