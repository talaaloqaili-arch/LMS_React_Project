import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

export default function AdminConfirmDialog({ title, text, action, danger = true, busy, error, onConfirm, onClose }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const titleId = useId()
  const textId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    cancelRef.current.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="admin-confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) onClose()
      }}
    >
      <div className="admin-confirm-body">
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="admin-icon-button" disabled={busy} onClick={onClose} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <p id={textId}>{text}</p>
        {error && <p className="admin-feedback admin-feedback-error" role="alert">{error}</p>}
        <div className="admin-confirm-actions">
          <button ref={cancelRef} type="button" className="admin-button admin-button-secondary" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className={danger ? 'admin-button admin-button-danger' : 'admin-button'} disabled={busy} onClick={onConfirm}>
            {busy ? 'Working…' : action}
          </button>
        </div>
      </div>
    </dialog>
  )
}
