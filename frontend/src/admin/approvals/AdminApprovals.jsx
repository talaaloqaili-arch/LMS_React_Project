import { UserCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx'
import AdminPagination from '../components/AdminPagination.jsx'
import { formatDate, initialsOf } from '../format.js'
import { decideInstructorApplication, loadInstructorApplications } from '../store.js'

const avatarColors = ['indigo', 'teal', 'slate', 'navy']

function ApplicationCard({ application, onDecision }) {
  const { id, name, email, headline, bio, status, created_at: joinedAt } = application

  return (
    <article className="admin-panel admin-application">
      <span className={`admin-avatar admin-application-avatar admin-avatar-${avatarColors[id % avatarColors.length]}`} aria-hidden="true">
        {initialsOf(name)}
      </span>
      <div className="admin-application-details">
        <div className="admin-application-heading">
          <h2>{name}</h2>
          <span className="admin-status-badge admin-capitalize">{status}</span>
        </div>
        {headline && <p className="admin-application-position">{headline}</p>}
        {bio && <blockquote>{bio}</blockquote>}
        <small>
          {email}
          {joinedAt && <>, registered <time dateTime={joinedAt}>{formatDate(joinedAt)}</time></>}
        </small>
      </div>
      <div className="admin-application-actions">
        <button type="button" className="admin-button admin-button-secondary" onClick={() => onDecision(application, 'reject')} aria-label={`Reject ${name}`}>
          Reject
        </button>
        <button type="button" className="admin-button" onClick={() => onDecision(application, 'approve')} aria-label={`Approve ${name}`}>
          Approve
        </button>
      </div>
    </article>
  )
}

export default function AdminApprovals() {
  const dispatch = useDispatch()
  const load = useSelector((state) => state.admin.approvals)
  const [page, setPage] = useState(1)
  const [revision, setRevision] = useState(0)
  const [confirmation, setConfirmation] = useState(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [dialogError, setDialogError] = useState('')
  const status = load.query === page ? load.status : 'idle'

  useEffect(() => {
    const request = dispatch(loadInstructorApplications(page))
    return () => request.abort()
  }, [dispatch, page, revision])

  function refresh() {
    setRevision((current) => current + 1)
  }

  function ask(application, decision) {
    setDialogError('')
    setConfirmation({ application, decision })
  }

  async function confirm() {
    const { application, decision } = confirmation
    setSaving(true)
    setDialogError('')
    setFeedback(null)

    try {
      await dispatch(decideInstructorApplication({ id: application.id, decision })).unwrap()
      setConfirmation(null)
      setFeedback({ message: `${application.name} was ${decision === 'approve' ? 'approved' : 'rejected'}.` })
      refresh()
    } catch (error) {
      if (error.status === 404 || error.status === 409) {
        setConfirmation(null)
        setFeedback({ error: true, message: 'This application is no longer pending.' })
        refresh()
      } else {
        setDialogError('Could not save this decision. Try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  const approving = confirmation?.decision === 'approve'

  return (
    <>
      <header className="admin-approvals-header">
        <h1>Instructor approvals</h1>
        <p>New instructors can create courses after you approve them.</p>
      </header>
      {feedback && <p className={`admin-feedback admin-feedback-${feedback.error ? 'error' : 'success'}`} role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      {(status === 'idle' || status === 'loading') && <p className="admin-panel" role="status">Loading instructor applications…</p>}
      {status === 'failed' && (
        <div className="admin-panel" role="alert">
          <p>Could not load instructor applications.</p>
          <button type="button" className="admin-button" onClick={refresh}>Try again</button>
        </div>
      )}
      {status === 'ready' && (load.data.applications.length ? (
        <>
          <div className="admin-applications">
            {load.data.applications.map((application) => <ApplicationCard key={application.id} application={application} onDecision={ask} />)}
          </div>
          <AdminPagination page={load.data.page} lastPage={load.data.last_page} onChange={setPage} />
        </>
      ) : (
        <div className="admin-panel admin-approvals-empty">
          <UserCheck size={36} aria-hidden="true" />
          <h2>No requests right now</h2>
          <p>New instructor requests appear here.</p>
        </div>
      ))}
      {confirmation && (
        <AdminConfirmDialog
          title={approving ? 'Approve this instructor?' : 'Reject this application?'}
          text={approving
            ? `${confirmation.application.name} will gain access to instructor features.`
            : `${confirmation.application.name} will be marked as rejected and remain unable to access instructor features.`}
          action={approving ? 'Approve instructor' : 'Reject application'}
          danger={!approving}
          busy={saving}
          error={dialogError}
          onConfirm={confirm}
          onClose={() => setConfirmation(null)}
        />
      )}
    </>
  )
}
