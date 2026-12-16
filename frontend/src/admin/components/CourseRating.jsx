import { Star } from 'lucide-react'

export default function CourseRating({ value }) {
  if (value == null) return 'Unrated'

  return (
    <span className="admin-rating">
      <Star size={15} fill="currentColor" aria-hidden="true" />
      <b>{value.toFixed(1)}<span className="admin-visually-hidden"> out of 5</span></b>
    </span>
  )
}
