import { ArrowLeft, BookOpenText, CircleCheckBig, CirclePlay } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readError } from '../../auth/api'
import PageState from '../../components/PageState'
import { lessonEmbedUrl } from './lessonMedia'
import StudentLogout from './StudentLogout'
import { finishLesson, useStudentResource } from './studentCoursesApi'
import './student-courses.css'

function LessonVideo({ url, title }) {
  if (!url) return <p className="muted">No video is available for this lesson.</p>

  const embed = lessonEmbedUrl(url)
  return (
    <div className="student-lesson-video">
      {embed ? (
        <iframe src={embed} title={title} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <video controls preload="metadata" src={url} aria-label={title} />
      )}
    </div>
  )
}

function LessonContent({ courseId, lesson, completed, saving, saveError, onFinish, next, onNext }) {
  const { data, loading, error, reload } = useStudentResource(`/v1/courses/${courseId}/lessons/${lesson.id}`)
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

function Player({ data }) {
  const { course, lessons } = data
  const [progress, setProgress] = useState(data)
  const [selected, setSelected] = useState(() => (
    lessons.find((lesson) => !data.completed_lessons[lesson.id])?.id ?? lessons[0]?.id
  ))
  const index = lessons.findIndex((lesson) => lesson.id === selected)
  const lesson = lessons[index]
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  function selectLesson(id) {
    setSaveError('')
    setSelected(id)
  }

  async function finish() {
    setSaveError('')
    setSaving(true)
    try {
      setProgress(await finishLesson(course.id, lesson.id))
    } catch (error) {
      setSaveError(readError(error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="player student-player">
      <header className="player-bar">
        <Link className="icon-btn" to="/my-courses" aria-label="Back to My courses"><ArrowLeft aria-hidden="true" /></Link>
        <div><b>{course.title}</b><span>Course player</span></div>
        <div className="player-progress">
          <div className={progress.progress === 100 ? 'progress done' : 'progress'} role="progressbar"
            aria-label="Course progress" aria-valuenow={progress.progress} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress.progress}%` }} />
          </div>
          <span>{progress.progress}%</span>
        </div>
        <StudentLogout />
      </header>
      {lesson ? (
        <div className="player-body">
          <nav className="player-list" aria-label="Lessons">
            <h2>Lessons</h2>
            {lessons.map((item) => {
              const done = Boolean(progress.completed_lessons[item.id])
              const Icon = done ? CircleCheckBig : item.type === 'video' ? CirclePlay : BookOpenText
              return (
                <button key={item.id} type="button" className={item.id === selected ? 'on' : ''}
                  aria-current={item.id === selected ? 'true' : undefined} disabled={saving} onClick={() => selectLesson(item.id)}>
                  <Icon size={20} className={done ? 'green' : undefined} aria-hidden="true" />
                  <span>{item.title}<small>{done ? 'Completed' : `${item.minutes} min`}</small></span>
                </button>
              )
            })}
          </nav>
          <div className="player-main">
            <LessonContent key={lesson.id} courseId={course.id} lesson={lesson}
              completed={Boolean(progress.completed_lessons[lesson.id])} saving={saving} saveError={saveError} onFinish={finish}
              next={lessons[index + 1]} onNext={selectLesson} />
          </div>
        </div>
      ) : (
        <div className="page-state">
          <h1>No lessons yet</h1>
          <p>The instructor hasn’t added any lessons to this course.</p>
          <Link to="/my-courses">Back to My courses</Link>
        </div>
      )}
    </main>
  )
}

export default function CoursePlayer() {
  const { id } = useParams()
  const valid = /^[1-9][0-9]*$/.test(id)
  const { data, loading, error, reload } = useStudentResource(valid ? `/v1/courses/${id}/player` : null)

  if (loading) return <PageState text="Loading course" />
  if (!data?.data) return (
    <main className="container page page-state">
      <h1>Course player unavailable</h1>
      {error && <p role="alert">{error}</p>}
      {valid && <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>}
      <Link to="/my-courses">Back to My courses</Link>
      <StudentLogout />
    </main>
  )

  return <Player key={id} data={data.data} />
}
