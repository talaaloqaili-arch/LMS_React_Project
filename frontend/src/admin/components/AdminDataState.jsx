export default function AdminDataState({ status, data, label, onRetry, children }) {
  if (status === 'ready') return children(data)

  if (status === 'failed') {
    return (
      <div className="admin-panel" role="alert">
        <p>Could not load {label}.</p>
        <button type="button" className="admin-button" onClick={onRetry}>Try again</button>
      </div>
    )
  }

  return <p className="admin-panel" role="status">Loading {label}…</p>
}
