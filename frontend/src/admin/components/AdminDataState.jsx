export function AdminLoading({ label, dashboard = false }) {
  return (
    <div className="admin-loading" role="status">
      <span className="admin-visually-hidden">Loading {label}…</span>
      <div className="admin-loading-layout" aria-hidden="true">
        {dashboard && (
          <div className="admin-stats">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="admin-stat" key={index}><span /><span /></div>
            ))}
          </div>
        )}
        <div className="admin-panel admin-loading-lines"><span /><span /><span /></div>
      </div>
    </div>
  )
}

export default function AdminDataState({ status, data, error, label, onRetry, dashboard, children }) {
  if (status === 'ready') return children(data)

  if (status === 'failed') {
    return (
      <div className="admin-panel admin-load-error">
        <div role="alert">
          <p>Could not load {label}.</p>
          {error?.message && <p>{error.message}</p>}
        </div>
        <button type="button" className="admin-button" onClick={onRetry}>Try again</button>
      </div>
    )
  }

  return <AdminLoading label={label} dashboard={dashboard} />
}
