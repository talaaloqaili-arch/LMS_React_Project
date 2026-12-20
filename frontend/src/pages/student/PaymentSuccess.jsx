import { Link, useSearchParams } from 'react-router-dom'
import PageState from '../../components/PageState'
import { useData } from '../../store/useData'
import { coursePrice } from '../../utils/format.js'
import Unavailable from './Unavailable'

// Stripe sends the student here after the payment: /payment/success?session_id=...
// Our backend says if the payment is done. It knows that from the webhook of Stripe.
export default function PaymentSuccess() {
  const [params] = useSearchParams()
  const { data, loading, error, reload } = useData(`/v1/payments/${params.get('session_id')}`)

  if (loading) return <main className="container page"><PageState text="Checking payment" /></main>
  if (error) return <Unavailable title="Receipt unavailable" error={error} reload={reload} backTo="/my-courses" backText="My courses" />

  const payment = data.data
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
