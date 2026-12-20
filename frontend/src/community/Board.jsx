import { MessagesSquare, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { api } from '../api.js'
import LoadError from '../components/LoadError'
import PageState from '../components/PageState'
import Pagination from '../components/Pagination'
import { loadData } from '../store/dataSlice'
import { useData } from '../store/useData'
import { initialsOf, timeAgo } from '../utils/format.js'
import { usePages } from '../utils/hooks.js'
import './community.css'

const CHECK_EVERY = 15000 // new posts come every 15 seconds

// The Q&A board of a course. The learners and the instructor use the same one.
export default function Board({ courseId }) {
  const dispatch = useDispatch()
  const path = `/v1/courses/${courseId}/board`
  const { data, loading, error, reload } = useData(path)
  const { shown, pages, showItem } = usePages(data?.data ?? [])

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) dispatch(loadData(path))
    }, CHECK_EVERY)
    return () => clearInterval(timer)
  }, [dispatch, path])

  if (loading) return <PageState text="Loading the board" />
  if (error) return <LoadError error={error} reload={reload} />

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

// The answers under a question, and the form to write one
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

// One question or one answer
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

// Sends a question. With a parentId it sends an answer.
function PostForm({ courseId, parentId, label, button, onSent }) {
  const dispatch = useDispatch()
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const path = `/v1/courses/${courseId}/board`
    try {
      await api.post(path, { parent_id: parentId, body: body.trim() })
      setBody('')
      await dispatch(loadData(path)) // the new post shows
      onSent()
    } catch (requestError) {
      setError(requestError.message)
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
