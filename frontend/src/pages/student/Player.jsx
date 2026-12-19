import { ArrowLeft, BookOpenText, CircleCheckBig, CirclePlay } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { readError } from '../../auth/api'
import StudentLogout from './StudentLogout'
import LessonContent from './LessonContent'
import CourseQuizzes from './quiz/CourseQuizzes'
import CourseHelp from '../../community/CourseHelp'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'
import { finishLesson } from './studentCoursesApi'

export default function Player({ data }) {
  const { course, lessons } = data
  const [progress, setProgress] = useState(data)
  const [selected, setSelected] = useState(() => (
    lessons.find((lesson) => !data.completed_lessons[lesson.id])?.id ?? lessons[0]?.id
  ))
  const index = lessons.findIndex((lesson) => lesson.id === selected)
  const lesson = lessons[index]
  const { shown, pages, showItem } = usePages(lessons, { firstItem: index })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  function selectLesson(id) {
    setSaveError('')
    setSelected(id)
    showItem(lessons.findIndex((item) => item.id === id))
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
            {shown.map((item) => {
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
            <Pagination {...pages} />
          </nav>
          <div className="player-main">
            <LessonContent key={lesson.id} courseId={course.id} lesson={lesson}
              completed={Boolean(progress.completed_lessons[lesson.id])} saving={saving} saveError={saveError} onFinish={finish}
              next={lessons[index + 1]} onNext={selectLesson} />
            <CourseQuizzes courseId={course.id} />
            <CourseHelp courseId={course.id} lessonTitle={lesson.title} />
          </div>
        </div>
      ) : (
        <div className="page-state">
          <h1>No lessons yet</h1>
          <p>The instructor hasn’t added any lessons to this course.</p>
          <CourseQuizzes courseId={course.id} />
          <Link to="/my-courses">Back to My courses</Link>
        </div>
      )}
    </main>
  )
}
