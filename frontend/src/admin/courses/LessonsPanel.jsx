import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api.js'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import LessonForm from './LessonForm'

// The lessons of the course: add, edit, delete and change the order.
// onChanged gets the new lessons from the backend.
export default function LessonsPanel({ courseId, lessons, onChanged }) {
  const { shown, start, pages, showItem } = usePages(lessons)
  const [editing, setEditing] = useState(null) // null = the form is closed, {} = a new lesson, or the lesson that we edit
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState(null) // the lesson in the "are you sure" window

  const saved = () => {
    setNotice(editing.id ? 'Lesson updated.' : 'Lesson added.')
    if (!editing.id) showItem(lessons.length) // the new lesson is the last one
    setEditing(null)
    onChanged()
  }

  // Runs a request, and shows its error if it fails
  const run = async (request) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request()
      onChanged()
    } catch (requestError) {
      setError(requestError.message)
    }
    setBusy(false)
  }

  const deleteLesson = async () => {
    const lesson = deleting
    setDeleting(null)
    await run(() => api.delete(`/admin/lessons/${lesson.id}`))
  }

  // step: -1 moves the lesson up, 1 moves it down. The backend gets all the ids in the new order.
  const moveLesson = (index, step) => {
    const ids = lessons.map((lesson) => lesson.id)
    const [moved] = ids.splice(index, 1) // take it out
    ids.splice(index + step, 0, moved) // put it in the new place
    showItem(index + step)
    run(() => api.patch(`/admin/courses/${courseId}/lessons/order`, { lessons: ids }))
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Lessons <span className="tag">{lessons.length}</span></h2>
        {!editing && <button className="btn btn-ghost" type="button" onClick={() => setEditing({})}><Plus size={16} /> Add lesson</button>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="tag tag-green" role="status">{notice}</p>}
      {lessons.length === 0 && !editing && <p className="muted">No lessons added yet.</p>}

      <ul className="edit-list">
        {shown.map((lesson, position) => {
          const index = start + position // the place in the full list, not in this page
          return (
            <li key={lesson.id}>
              <div><strong>{index + 1}. {lesson.title}</strong><small>{lesson.type === 'video' ? 'Video' : 'Reading'} · {lesson.minutes} min</small></div>
              <button className="icon-btn" type="button" onClick={() => moveLesson(index, -1)} disabled={busy || index === 0} aria-label="Move lesson up"><ArrowUp size={16} /></button>
              <button className="icon-btn" type="button" onClick={() => moveLesson(index, 1)} disabled={busy || index === lessons.length - 1} aria-label="Move lesson down"><ArrowDown size={16} /></button>
              <button className="icon-btn" type="button" onClick={() => setEditing(lesson)} disabled={busy} aria-label={`Edit ${lesson.title}`}>Edit</button>
              <button className="icon-btn" type="button" onClick={() => setDeleting(lesson)} disabled={busy} aria-label={`Delete ${lesson.title}`}><Trash2 size={16} /></button>
            </li>
          )
        })}
      </ul>
      <Pagination {...pages} />

      {deleting && (
        <ConfirmDialog
          title="Delete this lesson?"
          text={`"${deleting.title}" will be deleted. This cannot be undone.`}
          action="Delete lesson"
          onConfirm={deleteLesson}
          onClose={() => setDeleting(null)}
        />
      )}
      {editing && <LessonForm key={editing.id ?? 'new'} courseId={courseId} lesson={editing} onSaved={saved} onCancel={() => setEditing(null)} />}
    </section>
  )
}
