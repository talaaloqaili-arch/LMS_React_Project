import { ArrowLeft, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../../api.js'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import { coursePrice } from '../../utils/format.js'
import CatalogCourseCover from './CatalogCourseCover'
import Unavailable from './Unavailable'

// Shows the course and its price. The payment itself is on the page of Stripe, so we never see the card.
export default function Payment() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { data, loading, error, reload } = useData(`/v1/courses/${id}`)

  if (loading) return <main className="container page"><PageState text="Loading checkout" /></main>
  if (error) return <Unavailable title="Checkout unavailable" error={error} reload={reload} backTo="/courses" backText="Back to courses" />

  const { course, lessons, minutes, is_enrolled } = data.data
  if (is_enrolled) return <Navigate to="/my-courses" replace />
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
        <PayButton course={course} />
        <p className="muted secure"><Lock size={16} aria-hidden="true" /> Test checkout. Enter test card details only on Stripe</p>
        <p className="muted">Stripe shows the same price in US dollars (1 JOD = 1.41 USD)</p>
      </div>
      <Link className="btn btn-ghost payment-secondary" to={`/courses/${id}`}>
        <ArrowLeft size={18} aria-hidden="true" /> Back to the course
      </Link>
    </main>
  )
}

function PayButton({ course }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pay = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post(`/v1/courses/${course.id}/checkout`)
      const { url, session_id } = data.data
      if (url) window.location.assign(url) // opens Stripe
      else navigate(`/payment/success?session_id=${session_id}`) // already paid
    } catch (requestError) {
      setError(requestError.message)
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
