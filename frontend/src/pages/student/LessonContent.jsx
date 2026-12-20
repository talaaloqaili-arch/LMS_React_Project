import { CircleCheckBig } from 'lucide-react'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import LessonVideo from './LessonVideo'

// The open lesson: the video or the text, and the button to finish it.
export default function LessonContent({ courseId, lesson, completed, saving, saveError, onFinish, hasNext, onNext }) {
  const { data, loading, error, reload } = useData(`/v1/courses/${courseId}/lessons/${lesson.id}`)
  if (loading) return <PageState text="Loading lesson" />
  if (error) return <LoadError error={error} reload={reload} />

  const { content, video_url } = data.data

  return (
    <article className="lesson">
      <h1>{lesson.title}</h1>
      {lesson.type === 'video' && <LessonVideo url={video_url} title={lesson.title} />}
      {content && <p className="student-lesson-reading">{content}</p>}
      {lesson.type === 'reading' && !content && <p className="muted">There is no reading content for this lesson yet</p>}
      <footer>
        {completed ? (
          <>
            <span className="done-note" role="status"><CircleCheckBig size={18} aria-hidden="true" /> Lesson completed</span>
            {hasNext && <button type="button" className="btn btn-ghost" onClick={onNext}>Next lesson</button>}
          </>
        ) : (
          <button type="button" className="btn btn-primary" disabled={saving} onClick={onFinish}>
            {saving ? 'Saving…' : 'Mark lesson complete'}
          </button>
        )}
        {saveError && <p role="alert">{saveError}</p>}
      </footer>
    </article>
  )
}
