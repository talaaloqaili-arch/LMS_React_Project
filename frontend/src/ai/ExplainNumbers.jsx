import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import '../community/community.css'
import { explainInsights } from './aiRequests.js'

// The AI reads the numbers of the insights and writes what they mean, with one action for each finding
export default function ExplainNumbers() {
  const dispatch = useDispatch()
  const [findings, setFindings] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const explain = async () => {
    setBusy(true)
    setError('')
    const result = await dispatch(explainInsights())
    setBusy(false)
    if (explainInsights.rejected.match(result)) setError(result.payload.message)
    else setFindings(result.payload)
  }

  return (
    <div className="explain-numbers">
      <p>Not sure what the numbers say? The assistant reads them and tells you what to do next.</p>
      <button className="btn btn-blue" type="button" onClick={explain} disabled={busy}>
        <Sparkles size={18} aria-hidden="true" /> {busy ? 'Reading the numbers…' : 'Explain these numbers with AI'}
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
    </div>
  )
}
