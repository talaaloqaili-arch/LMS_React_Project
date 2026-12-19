import { Star } from 'lucide-react'
import { initialsOf, plural, timeAgo } from '../admin/format.js'
import Pagination from '../components/Pagination'
import { useCourseData } from '../store/useCourseData'
import { usePages } from '../utils/hooks.js'
import ReviewForm from './ReviewForm'
import './community.css'

// The rating form for learners, and the list of reviews.
// target: "courses" or "instructors". With formOnly it shows only the form.
export default function Reviews({ target, id, question, formOnly = false, onSaved }) {
  const { data, error, refresh } = useCourseData(`/v1/${target}/${id}/reviews`)
  const details = data?.data
  const { shown, pages } = usePages(details?.reviews ?? [])

  const saved = () => {
    refresh()
    onSaved?.()
  }

  if (!details) return error && !formOnly ? <p className="muted">The reviews could not be loaded.</p> : null

  const form = details.can_review && <ReviewForm target={target} id={id} mine={details.mine} question={question} onSaved={saved} />
  if (formOnly) return form || null

  return (
    <section className="reviews">
      <h2>Ratings and reviews</h2>
      {details.average !== null && (
        <p className="stars"><Star size={18} fill="currentColor" aria-hidden="true" /> <b>{details.average.toFixed(1)}</b> <span>from {plural(details.count, 'review')}</span></p>
      )}
      {form}
      {details.reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      <ul>
        {shown.map((review) => (
          <li key={review.id}>
            <span className="avatar avatar-blue" aria-hidden="true">{initialsOf(review.name)}</span>
            <div>
              <div className="review-head">
                <b>{review.name}</b>
                <span className="stars"><Star size={15} fill="currentColor" aria-hidden="true" /> <span>{review.rating} of 5</span></span>
                <span className="muted">{timeAgo(review.created_at)}</span>
              </div>
              {review.comment && <p>{review.comment}</p>}
            </div>
          </li>
        ))}
      </ul>
      <Pagination {...pages} />
    </section>
  )
}
