import Reviews from '../../community/Reviews'
import Modal from '../../components/Modal'

// The window of the "Rate this course" button: one form for the course and one for its instructor
export default function RateCourse({ course, onClose }) {
  return (
    <Modal title={course.title} onClose={onClose}>
      <Reviews formOnly target="courses" id={course.id} question="How was this course?" />
      <Reviews formOnly target="instructors" id={course.instructor.id} question={`How is ${course.instructor.name} as an instructor?`} />
    </Modal>
  )
}
