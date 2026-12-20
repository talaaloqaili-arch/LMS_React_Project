import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api.js'
import Pagination from '../../components/Pagination.jsx'
import { useData } from '../../store/useData.js'
import { formatDate, toQuery } from '../../utils/format.js'
import { useTitle } from '../../utils/hooks.js'
import AdminConfirmDialog from '../components/AdminConfirmDialog.jsx'
import AdminError from '../components/AdminError.jsx'
import AdminLoading from '../components/AdminLoading.jsx'
import CourseRating from '../components/CourseRating.jsx'
import Toast from '../components/Toast.jsx'

// All the reviews of the students. They appear on the website directly, and the admin deletes the bad ones.
export default function AdminReviews() {
  useTitle('Reviews')
  const [filters, setFilters] = useState({ about: '', page: 1 })
  const { data, loading, error, reload, refresh } = useData(`/admin/reviews?${toQuery(filters)}`)
  const [chosen, setChosen] = useState(null) // the review in the "are you sure" dialog
  const [busy, setBusy] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [toast, setToast] = useState(null)

  const ask = (review) => {
    setDialogError('')
    setChosen(review)
  }

  const deleteReview = async () => {
    setBusy(true)
    try {
      await api.delete(`/admin/reviews/${chosen.id}`)
      setChosen(null)
      setToast({ text: `The review of ${chosen.student} was deleted.` })
      refresh()
    } catch (requestError) {
      setDialogError(requestError.message)
    }
    setBusy(false)
  }

  return (
    <>
      <header className="admin-page-heading"><h1>Reviews</h1></header>
      <section className="admin-panel" aria-label="Manage reviews">
        <div className="admin-user-filters">
          <select aria-label="Reviews about" value={filters.about} onChange={(event) => setFilters({ about: event.target.value, page: 1 })}>
            <option value="">All reviews</option>
            <option value="course">Courses</option>
            <option value="instructor">Instructors</option>
          </select>
        </div>

        {loading && <AdminLoading />}
        {error && <AdminError error={error} reload={reload} />}
        {data?.reviews.length === 0 && <p className="admin-users-empty">No reviews yet.</p>}
        {data?.reviews.length > 0 && (
          <>
            <ReviewsTable reviews={data.reviews} onDelete={ask} />
            <Pagination page={data.page} lastPage={data.last_page} onChange={(page) => setFilters({ ...filters, page })} />
          </>
        )}
      </section>

      {chosen && (
        <AdminConfirmDialog
          title="Delete this review?"
          text={`The stars and the comment of ${chosen.student} about "${chosen.title}" will be removed. This cannot be undone.`}
          action="Delete review"
          busy={busy}
          error={dialogError}
          onConfirm={deleteReview}
          onClose={() => setChosen(null)}
        />
      )}
      <Toast message={toast} setMessage={setToast} />
    </>
  )
}

function ReviewsTable({ reviews, onDelete }) {
  return (
    <div className="admin-table-wrap" role="region" aria-label="Reviews" tabIndex={0}>
      <table className="admin-table admin-reviews-table">
        <thead>
          <tr>
            <th scope="col">Student</th>
            <th scope="col">About</th>
            <th scope="col">Rating</th>
            <th scope="col">Comment</th>
            <th scope="col">Date</th>
            <th scope="col"><span className="admin-visually-hidden">Delete</span></th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => (
            <tr key={review.id}>
              <th scope="row">{review.student}</th>
              <td>{review.title}<small className="admin-capitalize">{review.about}</small></td>
              <td><CourseRating value={review.rating} /></td>
              <td className="admin-review-comment">{review.comment ?? 'No comment'}</td>
              <td>{formatDate(review.created_at)}</td>
              <td>
                <button className="admin-icon-button" type="button" aria-label={`Delete the review of ${review.student}`} title="Delete" onClick={() => onDelete(review)}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
