import { UserCheck } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api.js'
import Pagination from '../../components/Pagination.jsx'
import { useData } from '../../store/useData.js'
import { formatDate, initialsOf } from '../../utils/format.js'
import { useTitle } from '../../utils/hooks.js'
import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx'
import AdminError from '../components/AdminError.jsx'
import AdminLoading from '../components/AdminLoading.jsx'
import Toast from '../components/Toast.jsx'

const avatarColors = ['indigo', 'teal', 'slate', 'navy']

// The admin approves or rejects the new instructors
export default function AdminApprovals() {
  useTitle('Instructor approvals')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload, refresh } = useData(`/admin/approvals?page=${page}`)
  const [question, setQuestion] = useState(null) // the open dialog: { application, decision: 'approve' or 'reject' }
  const [busy, setBusy] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [toast, setToast] = useState(null)

  const ask = (application, decision) => {
    setDialogError('')
    setQuestion({ application, decision })
  }

  const decide = async () => {
    const { application, decision } = question
    setBusy(true)
    try {
      await api.patch(`/admin/approvals/${application.id}`, { decision })
      setQuestion(null)
      setToast({ text: `${application.name} was ${decision === 'approve' ? 'approved' : 'rejected'}.` })
      refresh()
    } catch (requestError) {
      setDialogError(requestError.message)
    }
    setBusy(false)
  }

  const approving = question?.decision === 'approve'

  return (
    <>
      <header className="admin-approvals-header">
        <h1>Instructor approvals</h1>
        <p>New instructors can create courses after you approve them.</p>
      </header>
      {loading && <AdminLoading />}
      {error && <AdminError error={error} reload={reload} />}

      {data?.applications.length === 0 && (
        <div className="admin-panel admin-approvals-empty">
          <UserCheck size={36} aria-hidden="true" />
          <h2>No requests right now</h2>
          <p>New instructor requests appear here.</p>
        </div>
      )}
      {data?.applications.length > 0 && (
        <>
          <div className="admin-applications">
            {data.applications.map((application) => <ApplicationCard key={application.id} application={application} onDecision={ask} />)}
          </div>
          <Pagination page={data.page} lastPage={data.last_page} onChange={setPage} />
        </>
      )}

      {question && (
        <AdminConfirmDialog
          title={approving ? 'Approve this instructor?' : 'Reject this application?'}
          text={approving
            ? `${question.application.name} will gain access to instructor features.`
            : `${question.application.name} will be marked as rejected and remain unable to access instructor features.`}
          action={approving ? 'Approve instructor' : 'Reject application'}
          danger={!approving}
          busy={busy}
          error={dialogError}
          onConfirm={decide}
          onClose={() => setQuestion(null)}
        />
      )}
      <Toast message={toast} setMessage={setToast} />
    </>
  )
}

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
