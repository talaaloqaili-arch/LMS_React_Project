import { RotateCw } from 'lucide-react'

export default function QuizState({ resource, empty, children }) {
  const { data, error, loading, reload } = resource
  if (loading) return <p className="sq-state" role="status">Loading…</p>
  if (error) return (
    <div className="sq-state">
      <p role="alert">{error}</p>
      <button type="button" className="btn btn-ghost" onClick={reload}><RotateCw size={16} />Try again</button>
    </div>
  )
  if (!data || (Array.isArray(data) && !data.length)) return <div className="sq-state">{empty}</div>
  return children
}
