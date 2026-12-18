import { CircleCheckBig } from 'lucide-react'
import PageState from '../../components/PageState'
import LessonVideo from './LessonVideo'
import { useLesson } from './studentCoursesApi'

export default function LessonContent({ courseId, lesson, completed, saving, saveError, onFinish, next, onNext }) {
  const { data, loading, error, reload } = useLesson(courseId, lesson.id)
  if (loading) return <PageState text="Loading lesson" />
  if (error || !data?.data) return (
    <section className="page-state">
      <p role="alert">{error || 'This lesson is unavailable.'}</p>
      <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>
    </section>
  )

  const { content, video_url } = data.data

  return (
    <article className="lesson">
      <h1>{lesson.title}</h1>
      {lesson.type === 'video' && <LessonVideo url={video_url} title={lesson.title} />}
      {content && <p className="student-lesson-reading">{content}</p>}
      {lesson.type === 'reading' && !content && <p className="muted">There is no reading content for this lesson yet.</p>}
      <footer>
        {completed ? (
          <>
            <span className="done-note" role="status"><CircleCheckBig size={18} aria-hidden="true" /> Lesson completed</span>
            {next && <button type="button" className="btn btn-ghost" onClick={() => onNext(next.id)}>Next lesson</button>}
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
