import { useState } from 'react'
import Field from '../../components/Field'
import Modal from '../../components/Modal'
import { saveLesson } from '../../store/teachingSlice'
import { useAction } from '../../utils/hooks'

export default function LessonModal({ courseId, lesson, onClose }) {
  const { run, busy, errors } = useAction()
  const [video, setVideo] = useState(null)
  const [form, setForm] = useState({
    title: lesson.title || '', type: lesson.type || 'video', minutes: lesson.minutes || 5, content: lesson.content || '',
    // An uploaded file has a local path, which is not a link the instructor can edit
    video_url: lesson.video_url?.startsWith('http') ? lesson.video_url : '',
  })
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const isVideo = form.type === 'video'

  const submit = async (e) => {
    e.preventDefault()
    if (await run(saveLesson({ id: lesson.id, courseId, ...form, video: isVideo ? video : null }), 'Lesson saved')) onClose()
  }

  return (
    <Modal title={lesson.id ? 'Edit lesson' : 'Add lesson'} onClose={onClose} wide>
      <form onSubmit={submit}>
        <Field label="Title" name="title" required maxLength="150" value={form.title} onChange={change} error={errors.title} />
        <div className="field-row">
          <Field label="Type" as="select" name="type" value={form.type} onChange={change}>
            <option value="video">Video lesson</option>
            <option value="reading">Reading material</option>
          </Field>
          <Field label="Minutes" type="number" name="minutes" min="1" max="600" required value={form.minutes} onChange={change} error={errors.minutes} />
        </div>
        {isVideo && (
          <div className="field-row">
            <Field label="Video link" type="url" name="video_url" placeholder="https://www.youtube.com/watch?v=" value={form.video_url} onChange={change} error={errors.video_url} hint="YouTube, Vimeo or a direct link" />
            <Field label="Or upload a video" type="file" accept="video/mp4,video/webm" onChange={(e) => setVideo(e.target.files[0] || null)} error={errors.video} hint={lesson.video_url?.startsWith('/') ? 'A video is already uploaded' : 'MP4 or WebM'} />
          </div>
        )}
        <Field label={isVideo ? 'Notes under the video' : 'Text'} as="textarea" rows="10" name="content" required={!isVideo} value={form.content} onChange={change} error={errors.content} hint="Start a line with ## for a heading or - for a list. The AI uses this text to write tests and answer learners." />
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving' : 'Save lesson'}</button>
        </div>
      </form>
    </Modal>
  )
}
