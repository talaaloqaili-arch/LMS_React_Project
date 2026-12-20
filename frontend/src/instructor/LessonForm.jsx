import { Save } from 'lucide-react'
import { api } from '../api.js'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'

// Adds a lesson, or edits one. A new lesson is an empty object: {}
export default function LessonForm({ courseId, lesson, onSaved, onCancel }) {
  const startValues = {
    title: lesson.title ?? '',
    type: lesson.type ?? 'reading',
    minutes: lesson.minutes ?? 5,
    content: lesson.content ?? '',
    video_url: lesson.video_url ?? '',
  }
  const { form, input, submit, busy, message } = useForm(startValues, async (values) => {
    if (lesson.id) await api.put(`/instructor/lessons/${lesson.id}`, values)
    else await api.post(`/instructor/courses/${courseId}/lessons`, values)
    onSaved()
  })
  const isVideo = form.type === 'video'

  return (
    <form className="lesson-form" onSubmit={submit}>
      {message && <p className="form-error" role="alert">{message}</p>}
      <Field label="Lesson title" required maxLength={150} {...input('title')} />
      <div className="field-row">
        <Field label="Type" as="select" {...input('type')}>
          <option value="reading">Reading</option>
          <option value="video">Video</option>
        </Field>
        <Field label="Minutes" type="number" min="1" max="600" required {...input('minutes')} />
        {isVideo && <Field label="Video URL" type="url" required {...input('video_url')} />}
      </div>
      <Field label={isVideo ? 'Notes' : 'Reading content'} as="textarea" required={!isVideo} {...input('content')} />
      <div className="page-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={busy}><Save size={16} /> Save lesson</button>
      </div>
    </form>
  )
}
