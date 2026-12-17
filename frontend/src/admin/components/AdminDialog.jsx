import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

export default function AdminDialog({ title, descriptionId, busy = false, initialFocus, fallbackFocus, onClose, children }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    const trigger = document.activeElement
    const fallback = fallbackFocus?.current
    const focusTarget = initialFocus ?? closeRef
    dialog.showModal()
    focusTarget.current.focus()
    return () => {
      dialog.close()
      const returnTarget = trigger?.isConnected ? trigger : fallback
      returnTarget?.focus({ preventScroll: true })
    }
  }, [initialFocus, fallbackFocus])

  return (
    <dialog
      ref={dialogRef}
      className="admin-confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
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
          <button ref={closeRef} type="button" className="admin-icon-button" disabled={busy} onClick={onClose} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
