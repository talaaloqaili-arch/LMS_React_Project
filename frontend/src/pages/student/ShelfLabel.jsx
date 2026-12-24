import { ArrowRight } from 'lucide-react'

// The dark strip under a course card: the level of the course, and where the card goes
export default function ShelfLabel({ course }) {
  return (
    <div className="shelf-label">
      <strong className="shelf-level">{course.level}</strong>
      <span className="shelf-details">View course <ArrowRight size={16} aria-hidden="true" /></span>
    </div>
  )
}
