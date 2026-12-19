import { ArrowDown, ArrowLeft, ArrowUp, BookOpen, Plus, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { publishCourse, saveCourse } from '../store/coursesSlice'
import Pagination from '../components/Pagination'
import { useCourseData } from '../store/useCourseData'
import { usePages } from '../utils/hooks.js'
import { apiErrorMessage, instructorApi } from './instructorApi'

const emptyCourse = {
  title: '',
  summary: '',
  description: '',
  category: 'products',
  level: 'beginner',
  price: '0',
}

const emptyLesson = {
  title: '',
  type: 'reading',
  minutes: '5',
  content: '',
  video_url: '',
}

function Field({ label, className = '', as, ...props }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={props.id || props.name}>{label}</label>
      {as === 'textarea' ? <textarea id={props.id || props.name} {...props} /> : <input id={props.id || props.name} {...props} />}
    </div>
  )
}

export default function CourseEditor() {
  const { id } = useParams()
  const editing = Boolean(id)
  const { data, loading, error, refresh } = useCourseData(editing ? `/instructor/courses/${id}` : null)
  if (editing && loading) return <section className="page-state" role="status">Loading course…</section>
  if (editing && error) {
    return (
      <section className="page-state" role="alert">
        <h2>Could not load this course</h2>
        <p>{error}</p>
        <Link className="btn btn-ghost" to="/instructor/courses">Back to courses</Link>
      </section>
    )
  }

  return <EditorContent key={id || 'new'} id={id} data={data} reload={refresh} />
}

function EditorContent({ id, data, reload }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [form, setForm] = useState(() => data?.course ? {
    title: data.course.title || '',
    summary: data.course.summary || '',
    description: data.course.description || '',
    category: data.course.category || 'products',
    level: data.course.level || 'beginner',
    price: String(data.course.price ?? 0),
  } : emptyCourse)
  const [image, setImage] = useState(null)
  const [lessonForm, setLessonForm] = useState(emptyLesson)
  const [editingLesson, setEditingLesson] = useState(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  const setCourseField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const submitCourse = async (event) => {
    event.preventDefault()
    setBusy(true)
    setActionError('')
    setNotice('')
    const body = new FormData()
    for (const [key, value] of Object.entries(form)) body.append(key, value)
    if (image) body.append('image', image)
    if (editing) body.append('_method', 'PUT')

    try {
      const saved = await dispatch(saveCourse({ id: editing ? id : null, body })).unwrap()
      if (!editing) {
        navigate(`/instructor/courses/${saved.course.id}`, { replace: true })
      } else {
        setNotice('Course details saved.')
        reload()
      }
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const togglePublished = async () => {
    setBusy(true)
    setActionError('')
    try {
      await dispatch(publishCourse({ id, isPublished: !data.course.is_published })).unwrap()
      setNotice(data.course.is_published ? 'Course unpublished.' : 'Course published.')
      reload()
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const saveLesson = async (event) => {
    event.preventDefault()
    setBusy(true)
    setActionError('')
    const body = new FormData()
    for (const [key, value] of Object.entries(lessonForm)) {
      if (value !== '') body.append(key, value)
    }
    if (editingLesson.id) body.append('_method', 'PUT')

    try {
      await instructorApi.post(
        editingLesson.id ? `/instructor/lessons/${editingLesson.id}` : `/instructor/courses/${id}/lessons`,
        body,
      )
      if (!editingLesson.id) lessonPages.showItem(lessons.length) // The new lesson is the last one
      setEditingLesson(null)
      setLessonForm(emptyLesson)
      setNotice(editingLesson.id ? 'Lesson updated.' : 'Lesson added.')
      reload()
    } catch (requestError) {
      setActionError(apiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  const editLesson = (lesson) => {
    setEditingLesson(lesson)
    setLessonForm({
      title: lesson.title,
      type: lesson.type,
      minutes: String(lesson.minutes),
      content: lesson.content || '',
      video_url: lesson.video_url?.startsWith('http') ? lesson.video_url : '',
    })
  }

  const removeLesson = async (lesson) => {
    if (!window.confirm(`Delete "${lesson.title}"?`)) return
    setBusy(true)
    setActionError('')
    try {
      await instructorApi.delete(`/instructor/lessons/${lesson.id}`)
      setNotice('Lesson deleted.')
      reload()
    } catch (requestError) {
      setActionError(apiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  const moveLesson = async (index, step) => {
    const lessons = data.lessons
    const orderedIds = lessons.map((lesson) => lesson.id)
    ;[orderedIds[index], orderedIds[index + step]] = [orderedIds[index + step], orderedIds[index]]
    setBusy(true)
    setActionError('')
    try {
      await instructorApi.patch(`/instructor/courses/${id}/lessons/order`, { lessons: orderedIds })
      lessonPages.showItem(index + step)
      reload()
    } catch (requestError) {
      setActionError(apiErrorMessage(requestError))
      reload()
    } finally {
      setBusy(false)
    }
  }

  const course = data?.course
  const lessons = data?.lessons || []
  const quizzes = data?.quizzes || []
  const lessonPages = usePages(lessons)
  const quizPages = usePages(quizzes)

  return (
    <>
      <header className="page-header">
        <div>
          <Link className="row" to="/instructor/courses"><ArrowLeft size={16} /> Courses</Link>
          <h1>{editing ? course?.title : 'Create a course'}</h1>
          <p>{editing ? 'Edit the course details and organize lessons.' : 'Add the basic details, then save to start adding lessons.'}</p>
        </div>
        <div className="page-actions">
          {editing && (
            <button type="button" className={`btn ${course?.is_published ? 'btn-ghost' : 'btn-primary'}`} onClick={togglePublished} disabled={busy}>
              {course?.is_published ? 'Unpublish' : 'Publish'}
            </button>
          )}
        </div>
      </header>

      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      {notice && <p className="tag tag-green" role="status">{notice}</p>}

      <div className={editing ? 'editor' : ''}>
        <form className="panel" onSubmit={submitCourse}>
          <div className="panel-head"><h2>Course details</h2></div>
          <div className="field-row">
            <Field label="Course title" name="title" value={form.title} onChange={setCourseField} required maxLength={120} className="full" />
            <Field label="Short summary" name="summary" value={form.summary} onChange={setCourseField} required maxLength={200} className="full" />
            <Field label="Description" name="description" as="textarea" value={form.description} onChange={setCourseField} required maxLength={5000} className="full" />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="category">Training area</label>
              <select id="category" name="category" value={form.category} onChange={setCourseField} required>
                <option value="products">Product knowledge</option>
                <option value="pos">Cashier &amp; POS</option>
                <option value="service">Customer service</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="level">Level</label>
              <select id="level" name="level" value={form.level} onChange={setCourseField} required>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <Field label="Price (USD)" name="price" type="number" min="0" max="9999" step="0.01" value={form.price} onChange={setCourseField} required />
            <Field label="Cover image" name="image" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setImage(event.target.files?.[0] || null)} />
          </div>
          <div className="page-actions">
            <button className="btn btn-primary" type="submit" disabled={busy}><Save size={17} /> {busy ? 'Saving…' : 'Save course'}</button>
          </div>
        </form>

        {editing && (
          <div>
            <section className="panel">
              <div className="panel-head">
                <h2>Lessons <span className="tag">{lessons.length}</span></h2>
                {!editingLesson && <button className="btn btn-ghost" type="button" onClick={() => { setEditingLesson({}); setLessonForm(emptyLesson) }}><Plus size={16} /> Add lesson</button>}
              </div>
              {lessons.length === 0 && !editingLesson && <p className="muted">No lessons added yet.</p>}
              {lessons.length > 0 && (
                <ul className="edit-list">
                  {lessonPages.shown.map((lesson, position) => {
                    const index = lessonPages.start + position
                    return (
                    <li key={lesson.id}>
                      <div><strong>{index + 1}. {lesson.title}</strong><small>{lesson.type === 'video' ? 'Video' : 'Reading'} · {lesson.minutes} min</small></div>
                      <button className="icon-btn" type="button" onClick={() => moveLesson(index, -1)} disabled={busy || index === 0} aria-label="Move lesson up"><ArrowUp size={16} /></button>
                      <button className="icon-btn" type="button" onClick={() => moveLesson(index, 1)} disabled={busy || index === lessons.length - 1} aria-label="Move lesson down"><ArrowDown size={16} /></button>
                      <button className="icon-btn" type="button" onClick={() => editLesson(lesson)} disabled={busy} aria-label={`Edit ${lesson.title}`}>Edit</button>
                      <button className="icon-btn" type="button" onClick={() => removeLesson(lesson)} disabled={busy} aria-label={`Delete ${lesson.title}`}><Trash2 size={16} /></button>
                    </li>
                    )
                  })}
                </ul>
              )}
              <Pagination {...lessonPages.pages} />

              {editingLesson && (
                <form className="lesson-form" onSubmit={saveLesson}>
                  <div className="field-row">
                    <Field label="Lesson title" name="title" value={lessonForm.title} onChange={(event) => setLessonForm((current) => ({ ...current, title: event.target.value }))} required maxLength={150} className="full" />
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="lesson-type">Type</label>
                      <select id="lesson-type" value={lessonForm.type} onChange={(event) => setLessonForm((current) => ({ ...current, type: event.target.value }))}>
                        <option value="reading">Reading</option>
                        <option value="video">Video</option>
                      </select>
                    </div>
                    <Field label="Minutes" name="minutes" type="number" min="1" max="600" value={lessonForm.minutes} onChange={(event) => setLessonForm((current) => ({ ...current, minutes: event.target.value }))} required />
                    {lessonForm.type === 'video' && <Field label="Video URL" name="video_url" type="url" value={lessonForm.video_url} onChange={(event) => setLessonForm((current) => ({ ...current, video_url: event.target.value }))} required />}
                    <Field label={lessonForm.type === 'video' ? 'Notes' : 'Reading content'} name="content" as="textarea" value={lessonForm.content} onChange={(event) => setLessonForm((current) => ({ ...current, content: event.target.value }))} required={lessonForm.type === 'reading'} className="full" />
                  </div>
                  <div className="page-actions">
                    <button type="button" className="btn btn-ghost" onClick={() => setEditingLesson(null)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={busy}><Save size={16} /> Save lesson</button>
                  </div>
                </form>
              )}
            </section>

            <section className="panel">
              <div className="panel-head"><h2>Assessments <span className="tag">{quizzes.length}</span></h2>
              <Link className="btn btn-ghost" to={`/instructor/courses/${id}/quiz`}><Plus size={16} /> Add test</Link>
              </div>
              {quizzes.length === 0 ? (
                <p className="muted">No assessments have been added to this course.</p>
              ) : (
                <ul className="edit-list">
                  {quizPages.shown.map((quiz) => (
                    <li key={quiz.id}>
                      <BookOpen aria-hidden="true" />
                      <div><strong>{quiz.title}</strong><small>{quiz.questions_count} questions · {quiz.attempts_count} attempts</small></div>
                      <Link className="btn btn-ghost" to={`/instructor/courses/${id}/quiz`}><Plus size={16} /> Add test</Link>
                      <Link className="btn btn-ghost" to={`/instructor/courses/${id}/quiz/${quiz.id}`}>Edit</Link>

                    </li>
                  ))}
                </ul>
              )}
              <Pagination {...quizPages.pages} />
            </section>
            
          </div>
        )}
      </div>
      
    </>
  )
}
