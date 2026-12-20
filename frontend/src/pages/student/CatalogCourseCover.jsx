import { useState } from 'react'
import CoverDrawing from './CoverDrawing'

// The image of a course. If there is no image, or it does not open, a drawing shows.
export default function CourseCover({ course }) {
  const [failed, setFailed] = useState(false)

  if (!course.thumbnail_path || failed) return <CoverDrawing course={course} />
  return <img className="cover" src={`/storage/${course.thumbnail_path}`} alt="" loading="lazy" onError={() => setFailed(true)} />
}
