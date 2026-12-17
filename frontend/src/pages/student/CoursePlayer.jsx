import { ArrowLeft, BookOpenText, Check, CircleCheckBig, CirclePlay, ClipboardCheck, MessagesSquare, NotebookText, Sparkles } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import PageState, { Empty } from '../../components/PageState'
import ProgressBar from '../../components/ProgressBar'
import RichText from '../../components/RichText'
import VideoPlayer from '../../components/VideoPlayer'
import { chatCleared } from '../../store/communitySlice'
import { completeLesson, loadPlayer } from '../../store/learningSlice'
import { homeOf } from '../../utils/constants'
import { useAction, useLoad, useTitle } from '../../utils/hooks'
import Assistant from './Assistant'
import Board from './Board'

export default function CoursePlayer() {
  const { id } = useParams()
  const load = useLoad(loadPlayer, (state) => state.learning.player, id)
  useTitle(load.data?.course.title)
  return <PageState {...load}>{(data) => <Player key={id} data={data} />}</PageState>
}

function Player({ data }) {
  const { course, lessons, quizzes, completed_lessons: done, is_enrolled: isEnrolled } = data
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()
  const { run, busy } = useAction()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState('lesson')

  // Open the lesson from the link, or the first one that is not finished
  const asked = lessons.find((l) => l.id === Number(params.get('lesson')))
  const [firstOpen] = useState(() => lessons.find((l) => !done.includes(l.id)) || lessons[0])
  const lesson = asked || firstOpen
  const index = lessons.indexOf(lesson)
  const next = lessons[index + 1]

  useEffect(() => () => dispatch(chatCleared()), [dispatch])

  const open = (id) => {
    setParams({ lesson: id }, { replace: true })
    setTab('lesson')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const finish = async () => {
    const isNew = !done.includes(lesson.id)
    if (isNew && !(await run(completeLesson(lesson.id), 'Lesson finished, +10 points'))) return
    if (next) open(next.id)
  }

  const isDone = lesson && done.includes(lesson.id)

  return (
    <div className="player">
      <header className="player-bar">
        <Link to={homeOf(user)} className="icon-btn" aria-label="Back"><ArrowLeft /></Link>
        <div><b>{course.title}</b><span>{course.instructor.name}</span></div>
        {isEnrolled && (
          <div className="player-progress">
            <ProgressBar value={data.progress} label="Course progress" />
            <span>{data.progress}%</span>
          </div>
        )}
      </header>

      <div className="player-body">
        <nav className="player-list" aria-label="Course content">
          <h2>Lessons</h2>
          {lessons.map((item) => (
            <button key={item.id} className={item === lesson ? 'on' : ''} onClick={() => open(item.id)}>
              {done.includes(item.id) ? <CircleCheckBig size={20} className="green" /> : item.type === 'video' ? <CirclePlay size={20} /> : <BookOpenText size={20} />}
              <span>{item.title}<small>{item.minutes} min</small></span>
            </button>
          ))}
          {quizzes.length > 0 && <h2>Practical tests</h2>}
          {quizzes.map((quiz) => <QuizLink key={quiz.id} quiz={quiz} isEnrolled={isEnrolled} />)}
        </nav>

        <div className="player-main">
          <div className="tabs" role="tablist">
            {[['lesson', 'Lesson', NotebookText], ['board', 'Q&A board', MessagesSquare], ['assistant', 'Study assistant', Sparkles]].map(([key, label, Icon]) => (
              <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
                <Icon size={18} /> {label}
                {tab === key && <motion.i layoutId="tab-line" />}
              </button>
            ))}
          </div>

          {tab === 'board' && <Board courseId={course.id} />}
          {tab === 'assistant' && <Assistant courseId={course.id} lesson={lesson} />}
          {tab === 'lesson' && !lesson && <Empty icon={BookOpenText} title="This course has no lessons yet" />}
          {tab === 'lesson' && lesson && (
            <AnimatePresence mode="wait">
              <motion.article key={lesson.id} className="lesson" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
                <h1>{lesson.title}</h1>
                {lesson.type === 'video' && <VideoPlayer url={lesson.video_url} title={lesson.title} onEnded={() => isEnrolled && !isDone && run(completeLesson(lesson.id), 'Lesson finished, +10 points')} />}
                <RichText text={lesson.content} />
                {isEnrolled && (
                  <footer>
                    {isDone && <span className="done-note"><Check size={18} /> Finished</span>}
                    {(!isDone || next) && (
                      <button className="btn btn-primary" onClick={finish} disabled={busy}>
                        {isDone ? `Next: ${next.title}` : next ? 'Finish and continue' : 'Finish lesson'}
                      </button>
                    )}
                    {isDone && !next && quizzes[0] && !quizzes[0].passed && <Link className="btn btn-primary" to={`/quiz/${quizzes[0].id}`}>Take the test</Link>}
                  </footer>
                )}
              </motion.article>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  )
}

function QuizLink({ quiz, isEnrolled }) {
  const note = quiz.passed
    ? `Passed with ${quiz.best_score}%`
    : quiz.waiting
      ? 'Waiting for your instructor'
      : quiz.best_score != null ? `Best score ${quiz.best_score}%` : `${quiz.questions_count} questions`
  const content = (
    <>
      {quiz.passed ? <CircleCheckBig size={20} className="green" /> : <ClipboardCheck size={20} />}
      <span>{quiz.title}<small>{note}</small></span>
    </>
  )
  if (!isEnrolled) return <div className="player-item">{content}</div>
  return <Link to={quiz.waiting ? `/attempts/${quiz.last_attempt_id}` : `/quiz/${quiz.id}`}>{content}</Link>
}
