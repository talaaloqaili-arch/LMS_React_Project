import { MessagesSquare, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { initialsOf, timeAgo } from '../admin/format.js'
import PageState from '../components/PageState'
import Pagination from '../components/Pagination'
import { refreshCourseData, sendPost } from '../store/coursesSlice'
import { useCourseData } from '../store/useCourseData'
import { usePages } from '../utils/hooks.js'
import './community.css'

const CHECK_EVERY = 15000 // new posts come every 15 seconds

// The Q&A board of a course. The learners and the instructor use the same one.
export default function Board({ courseId }) {
  const dispatch = useDispatch()
  const path = `/v1/courses/${courseId}/board`
  const { data, loading, error, reload } = useCourseData(path)
  const { shown, pages, showItem } = usePages(data?.data ?? [])

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) dispatch(refreshCourseData(path))
    }, CHECK_EVERY)
    return () => clearInterval(timer)
  }, [dispatch, path])

  if (loading) return <PageState text="Loading the board" />
  if (error) {
    return (
      <div className="page-state">
        <p role="alert">{error}</p>
        <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
      </div>
    )
  }

  return (
    <div className="board">
      <PostForm courseId={courseId} label="Ask a question" button="Post question" onSent={() => showItem(0)} />
      {data.data.length === 0 ? (
        <div className="page-state">
          <MessagesSquare size={30} aria-hidden="true" />
          <h3>No questions yet</h3>
          <p>The instructor and the learners of this course see every question.</p>
        </div>
      ) : (
        <ul>
          {shown.map((post) => (
            <li key={post.id}>
              <Post post={post} />
              <Replies courseId={courseId} post={post} />
            </li>
          ))}
        </ul>
      )}
      <Pagination {...pages} />
    </div>
  )
}

function Replies({ courseId, post }) {
  const { shown, pages, showItem } = usePages(post.replies)

  return (
    <div className="replies">
      {shown.map((reply) => <Post key={reply.id} post={reply} />)}
      <Pagination {...pages} />
      <PostForm courseId={courseId} parentId={post.id} label="Write an answer" button="Answer" onSent={() => showItem(post.replies.length)} />
    </div>
  )
}

function Post({ post }) {
  return (
    <div className="post">
      <span className={`avatar ${post.is_instructor ? 'avatar-red' : 'avatar-blue'}`} aria-hidden="true">{initialsOf(post.name)}</span>
      <div>
        <div className="review-head">
          <b>{post.name}</b>
          {post.is_instructor && <span className="tag tag-blue">Instructor</span>}
          <span className="muted">{timeAgo(post.created_at)}</span>
        </div>
        <p>{post.body}</p>
      </div>
    </div>
  )
}

function PostForm({ courseId, parentId, label, button, onSent }) {
  const dispatch = useDispatch()
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const result = await dispatch(sendPost({ courseId, parentId, body: body.trim() }))
    if (sendPost.rejected.match(result)) setError(result.payload.message)
    else {
      setBody('')
      await dispatch(refreshCourseData(`/v1/courses/${courseId}/board`))
      onSent()
    }
    setBusy(false)
  }

  return (
    <>
      <form className="inline-form" onSubmit={submit}>
        <input value={body} onChange={(event) => setBody(event.target.value)} maxLength="1500" placeholder={label} aria-label={label} />
        <button className={`btn ${parentId ? 'btn-ghost' : 'btn-primary'}`} disabled={!body.trim() || busy}><Send size={16} aria-hidden="true" /> {button}</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
    </>
  )
}
