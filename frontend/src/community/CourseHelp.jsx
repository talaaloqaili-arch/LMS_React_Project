import { MessagesSquare, Sparkles } from 'lucide-react'
import { useState } from 'react'
import Assistant from '../ai/Assistant'
import Board from './Board'
import './community.css'

const TABS = [['assistant', 'Study assistant', Sparkles], ['board', 'Q&A board', MessagesSquare]]

// Under the lesson: ask the AI, or ask the instructor and the other learners
export default function CourseHelp({ courseId, lessonTitle }) {
  const [open, setOpen] = useState('assistant')

  return (
    <section className="course-help" aria-label="Help">
      <div className="tabs" role="tablist" aria-label="Help">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} id={`tab-${id}`} type="button" role="tab" aria-selected={open === id} aria-controls={`help-${id}`} onClick={() => setOpen(id)}>
            <Icon size={18} aria-hidden="true" /> {label}
            {open === id && <i />}
          </button>
        ))}
      </div>
      {/* The chat stays in the page, so it is not lost when the board opens */}
      <div id="help-assistant" role="tabpanel" aria-labelledby="tab-assistant" hidden={open !== 'assistant'}>
        <Assistant courseId={courseId} lessonTitle={lessonTitle} />
      </div>
      {open === 'board' && <div id="help-board" role="tabpanel" aria-labelledby="tab-board"><Board courseId={courseId} /></div>}
    </section>
  )
}
