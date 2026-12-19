import { Link, Navigate, useSearchParams } from 'react-router-dom'
import PageState from '../../components/PageState'
import { coursePrice, useStudentResource } from './studentCoursesApi'

function Confirmation({ sessionId }) {
  const { data, loading, error, reload } = useStudentResource(`/v1/payments/${sessionId}`)
  const payment = data?.data

  if (loading) return <main className="container page"><PageState text="Checking payment" /></main>
  if (!payment) return (
    <main className="container page page-state">
      <h1>Receipt unavailable</h1>
      {error && <p role="alert">{error}</p>}
      <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>
      <Link className="btn btn-ghost payment-secondary" to="/my-courses">My courses</Link>
    </main>
  )

  if (payment.status !== 'paid') return (
    <main className="container page page-state">
      <h1>Payment confirmation pending</h1>
      <p>The course will appear in My courses once Stripe confirms the payment</p>
      <button type="button" className="btn btn-primary" onClick={reload}>Check again</button>
      <Link className="btn btn-ghost payment-secondary" to="/my-courses">My courses</Link>
    </main>
  )

  const total = coursePrice(payment)
  const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(payment.paid_at))

  return (
    <main className="page result">
      <div className="receipt-slot">
        <div className="receipt">
          <h1>Payment received</h1>
          <p><time dateTime={payment.paid_at}>{date}</time></p>
          <hr />
          <div className="receipt-line"><span>{payment.course.title}</span><span>{total}</span></div>
          <hr />
          <div className="receipt-line receipt-total"><span>Paid</span><span>{total}</span></div>
          <div className="barcode" aria-hidden="true" />
        </div>
      </div>
      <Link className="btn btn-primary btn-big" to="/my-courses">Go to My courses</Link>
    </main>
  )
}

export default function PaymentSuccess() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id') ?? ''
  if (!/^cs_test_[A-Za-z0-9]+$/.test(sessionId)) return <Navigate to="/courses" replace />
  return <Confirmation sessionId={sessionId} />
}
