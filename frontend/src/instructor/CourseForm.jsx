import { Save } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import Field from '../components/Field.jsx'
import { useForm } from '../utils/hooks.js'

const newCourse = { title: '', summary: '', description: '', category: 'products', level: 'beginner', price: 0 }

// The details of the course. Without a course it creates a new one.
export default function CourseForm({ course = newCourse, onSaved }) {
  const navigate = useNavigate()
  const [image, setImage] = useState(null)
  const [saved, setSaved] = useState(false)

  const { title, summary, description, category, level, price } = course
  const { input, submit, busy, message } = useForm({ title, summary, description, category, level, price }, async (form) => {
    setSaved(false)

    // FormData and not JSON, because it can carry an image
    const body = new FormData()
    for (const name in form) body.append(name, form[name])
    if (image) body.append('image', image)

    if (course.id) {
      body.append('_method', 'PUT') // PHP reads files only from POST, so Laravel gets PUT this way
      await api.post(`/instructor/courses/${course.id}`, body)
      setSaved(true)
      onSaved()
    } else {
      const { data } = await api.post('/instructor/courses', body)
      navigate(`/instructor/courses/${data.course.id}`, { replace: true })
    }
  })

  return (
    <form className="panel" onSubmit={submit}>
      <div className="panel-head"><h2>Course details</h2></div>
      {message && <p className="form-error" role="alert">{message}</p>}
      {saved && <p className="tag tag-green" role="status">Course details saved.</p>}

      <Field label="Course title" required maxLength={120} {...input('title')} />
      <Field label="Short summary" required maxLength={200} {...input('summary')} />
      <Field label="Description" as="textarea" required maxLength={5000} {...input('description')} />
      <div className="field-row">
        <Field label="Training area" as="select" required {...input('category')}>
          <option value="products">Product knowledge</option>
          <option value="pos">Cashier &amp; POS</option>
          <option value="service">Customer service</option>
        </Field>
        <Field label="Level" as="select" required {...input('level')}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </Field>
        <Field label="Price (JOD)" type="number" min="0" max="9999" step="0.01" required {...input('price')} />
        <Field label="Cover image" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setImage(event.target.files[0])} />
      </div>
      <div className="page-actions">
        <button className="btn btn-primary" disabled={busy}><Save size={17} /> {busy ? 'Saving…' : 'Save course'}</button>
      </div>
    </form>
  )
}
