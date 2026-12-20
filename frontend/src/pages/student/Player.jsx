import { ArrowLeft, BookOpenText, CircleCheckBig, CirclePlay } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api.js'
import StudentLogout from './StudentLogout'
import LessonContent from './LessonContent'
import CourseQuizzes from './quiz/CourseQuizzes'
import CourseHelp from '../../community/CourseHelp'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'

// The course page: the lessons on the left, the open lesson in the middle, and the help (AI and board) beside it
export default function Player({ data }) {
  const { course, lessons } = data
  // progress changes after every finished lesson: { progress: 75, completed_lessons: { 12: '2026-12-01' } }
  const [progress, setProgress] = useState(data)
  const isDone = (item) => Boolean(progress.completed_lessons[item.id])

  // The course opens on the first lesson that is not finished
  const firstOpen = lessons.findIndex((item) => !isDone(item))
  const [index, setIndex] = useState(firstOpen === -1 ? 0 : firstOpen)
  const lesson = lessons[index]
  const { shown, start, pages, showItem } = usePages(lessons, index)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const openLesson = (newIndex) => {
    setSaveError('')
    setIndex(newIndex)
    showItem(newIndex)
  }

  const finishLesson = async () => {
    setSaveError('')
    setSaving(true)
    try {
      const response = await api.put(`/v1/courses/${course.id}/lessons/${lesson.id}/progress`)
      setProgress(response.data.data)
    } catch (error) {
      setSaveError(error.message)
    }
    setSaving(false)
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
            {shown.map((item, position) => {
              const done = isDone(item)
              const open = item.id === lesson.id
              const Icon = done ? CircleCheckBig : item.type === 'video' ? CirclePlay : BookOpenText
              return (
                <button key={item.id} type="button" className={open ? 'on' : ''} aria-current={open} disabled={saving} onClick={() => openLesson(start + position)}>
                  <Icon size={20} className={done ? 'green' : undefined} aria-hidden="true" />
                  <span>{item.title}<small>{done ? 'Completed' : `${item.minutes} min`}</small></span>
                </button>
              )
            })}
            <Pagination {...pages} />
          </nav>
          <div className="player-main">
            <LessonContent
              courseId={course.id}
              lesson={lesson}
              completed={isDone(lesson)}
              saving={saving}
              saveError={saveError}
              onFinish={finishLesson}
              hasNext={index + 1 < lessons.length}
              onNext={() => openLesson(index + 1)}
            />
            <CourseQuizzes courseId={course.id} />
            <CourseHelp courseId={course.id} lessonTitle={lesson.title} />
          </div>
        </div>
      ) : (
        <div className="page-state">
          <h1>No lessons yet</h1>
          <p>The instructor hasn’t added any lessons to this course</p>
          <CourseQuizzes courseId={course.id} />
          <Link to="/my-courses">Back to My courses</Link>
        </div>
      )}
    </main>
  )
}
