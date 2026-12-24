import { ChevronDown, Sparkles } from 'lucide-react'
import './ai.css'

// A box for an AI tool. It is closed at first, so it does not fill the page.
// A click on the title opens it, and another click closes it.
//   <AiPanel title="Find what to improve" text="One line about what it does"> ...the tool... </AiPanel>
export default function AiPanel({ title, text, className = '', children }) {
  return (
    <details className={`ai-panel ${className}`}>
      <summary>
        <span className="ai-panel-icon"><Sparkles size={20} aria-hidden="true" /></span>
        <span className="ai-panel-title">
          <b>{title}</b>
          {text && <small>{text}</small>}
        </span>
        <ChevronDown className="ai-panel-arrow" size={20} aria-hidden="true" />
      </summary>
      <div className="ai-panel-body">{children}</div>
    </details>
  )
}
