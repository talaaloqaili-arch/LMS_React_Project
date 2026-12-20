// The data of an admin page did not come. The button tries again.
export default function AdminError({ error, reload }) {
  return (
    <div className="admin-panel admin-load-error">
      <p role="alert">{error}</p>
      <button type="button" className="admin-button" onClick={reload}>Try again</button>
    </div>
  )
}
