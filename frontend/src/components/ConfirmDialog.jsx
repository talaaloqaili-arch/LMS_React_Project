import Modal from './Modal'

// Asks "are you sure?" inside the site, instead of the browser alert.
// The page shows it only while it has something to ask about.
export default function ConfirmDialog({ title, text, action, busy, error, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p>{text}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions">
        <button className="btn btn-ghost" type="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-danger" type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : action}</button>
      </div>
    </Modal>
  )
}
