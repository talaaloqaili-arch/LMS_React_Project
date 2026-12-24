import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import AiPanel from './AiPanel.jsx'
import { explainInsights } from './aiRequests.js'

// The AI reads the numbers of the insights and finds what the company should improve first,
// with one action for each finding
export default function ExplainNumbers() {
  const [findings, setFindings] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const explain = async () => {
    setBusy(true)
    setError('')
    try {
      setFindings(await explainInsights())
    } catch (requestError) {
      setError(requestError.message)
    }
    setBusy(false)
  }

  return (
    <AiPanel title="Find what to improve" text="The AI reads these numbers and shows which courses, tests and questions need work first.">
      <button className="btn btn-blue" type="button" onClick={explain} disabled={busy}>
        <Sparkles size={18} aria-hidden="true" /> {busy ? 'Reading the numbers…' : findings.length ? 'Look again' : 'Find what to improve'}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
      {findings.length > 0 && (
        <div className="findings" aria-live="polite">
          {findings.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.finding}</p>
              <p><b>Next step:</b> {item.action}</p>
            </article>
          ))}
        </div>
      )}
    </AiPanel>
  )
}
