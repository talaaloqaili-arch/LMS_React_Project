import AdminDialog from './AdminDialog.jsx'

// Asks "are you sure?" before an action. danger makes the button red.
export default function AdminConfirmDialog({ title, text, action, danger = true, busy, error, onConfirm, onClose }) {
  return (
    <AdminDialog title={title} onClose={onClose}>
      <p>{text}</p>
      {error && <p className="admin-toast admin-toast-error" role="alert">{error}</p>}
      <div className="admin-confirm-actions">
        <button type="button" className="admin-button admin-button-secondary" disabled={busy} onClick={onClose}>Cancel</button>
        <button type="button" className={danger ? 'admin-button admin-button-danger' : 'admin-button'} disabled={busy} onClick={onConfirm}>
          {busy ? 'Working…' : action}
        </button>
      </div>
    </AdminDialog>
  )
}
