import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

// A window above the page. It closes with the X, the Escape key or a click outside.
export default function AdminDialog({ title, onClose, children }) {
  const dialog = useRef(null)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="admin-confirm-dialog" aria-label={title} onClose={onClose} onClick={(event) => event.target === dialog.current && onClose()}>
      <div className="admin-confirm-body">
        <header>
          <h2>{title}</h2>
          <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close"><X size={20} aria-hidden="true" /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
