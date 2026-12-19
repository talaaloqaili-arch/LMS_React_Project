import { ArrowLeft, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { readError } from '../../auth/api'
import PageState from '../../components/PageState'
import CatalogCourseCover from './CatalogCourseCover'
import { startCheckout } from './paymentApi'
import { coursePrice, useStudentResource } from './studentCoursesApi'

function PayButton({ course }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pay() {
    setBusy(true)
    setError('')
    try {
      const checkout = await startCheckout(course.id)
      if (checkout.url) {
        const url = new URL(checkout.url)
        if (url.origin !== 'https://checkout.stripe.com') throw new Error('Invalid checkout URL')
        window.location.assign(url.href)
      } else {
        navigate(`/payment/success?session_id=${encodeURIComponent(checkout.session_id)}`)
      }
    } catch (error) {
      setError(readError(error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <button className="btn btn-primary btn-big" type="button" disabled={busy} onClick={pay}>
        {busy ? 'Opening Stripe…' : `Pay ${coursePrice(course)} with Stripe`}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </>
  )
}

export default function Payment() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const validId = /^[1-9][0-9]*$/.test(id)
  const { data, loading, error, reload } = useStudentResource(validId ? `/v1/courses/${id}` : null)
  const details = data?.data

  if (loading) return <main className="container page"><PageState text="Loading checkout" /></main>
  if (!details) return (
    <main className="container page page-state">
      <h1>Checkout unavailable</h1>
      {error && <p role="alert">{error}</p>}
      {validId && <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>}
      <Link to="/courses">Back to courses</Link>
    </main>
  )
  if (details.is_enrolled) return <Navigate to="/my-courses" replace />

  const { course, lessons, minutes } = details
  if (course.price_minor === 0) return <Navigate to={`/courses/${id}`} replace />

  return (
    <main className="container page payment">
      <h1>Buy this course</h1>
      {params.get('canceled') === '1' && <p className="form-error" role="status">Checkout was closed. You can try again below</p>}
      <div className="payment-box">
        <div className="my-course-cover"><CatalogCourseCover course={course} /></div>
        <div>
          <h2>{course.title}</h2>
          <p className="muted">
            {course.instructor.name} · {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} · {minutes} min
          </p>
        </div>
        <div className="receipt payment-receipt">
          <div className="receipt-line"><span>Course</span><span>{coursePrice(course)}</span></div>
          <hr />
          <div className="receipt-line receipt-total"><span>Total</span><span>{coursePrice(course)}</span></div>
        </div>
        <PayButton key={course.id} course={course} />
        <p className="muted secure"><Lock size={16} aria-hidden="true" /> Test checkout. Enter test card details only on Stripe</p>
      </div>
      <Link className="btn btn-ghost payment-secondary" to={`/courses/${id}`}>
        <ArrowLeft size={18} aria-hidden="true" /> Back to the course
      </Link>
    </main>
  )
}
