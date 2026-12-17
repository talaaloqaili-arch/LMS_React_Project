import { useId, useRef } from 'react'
import AdminDialog from './AdminDialog.jsx'

export default function AdminConfirmDialog({ title, text, action, danger = true, busy, error, onConfirm, onClose }) {
  const cancelRef = useRef(null)
  const textId = useId()

  return (
    <AdminDialog title={title} descriptionId={textId} busy={busy} initialFocus={cancelRef} onClose={onClose}>
      <p id={textId}>{text}</p>
      <div role="alert">{error && <p className="admin-toast admin-toast-error">{error}</p>}</div>
      <div className="admin-confirm-actions">
        <button ref={cancelRef} type="button" className="admin-button admin-button-secondary" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button type="button" className={danger ? 'admin-button admin-button-danger' : 'admin-button'} disabled={busy} onClick={onConfirm}>
          {busy ? 'Working…' : action}
        </button>
      </div>
    </AdminDialog>
  )
}
