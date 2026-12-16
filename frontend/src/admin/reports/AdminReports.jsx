import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AdminDataState from '../components/AdminDataState.jsx'
import AdminPagination from '../components/AdminPagination.jsx'
import AdminStats from '../components/AdminStats.jsx'
import BarList from '../components/BarList.jsx'
import TopCourses from '../components/TopCourses.jsx'
import { formatMoney, formatUtcDate, plural } from '../format.js'
import { loadAdminReports } from '../store.js'

const presets = [[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [365, 'Last year']]

function recentDates(days) {
  const today = new Date()
  const first = new Date(today)
  first.setUTCDate(first.getUTCDate() - days + 1)
  return { from: first.toISOString().slice(0, 10), to: today.toISOString().slice(0, 10), payment_page: 1 }
}

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function PaymentHistory({ payments, page, lastPage, onPage }) {
  return (
    <section className="admin-panel" aria-labelledby="payment-history">
      <h2 id="payment-history">Payments</h2>
      {payments.length ? (
        <>
          <div className="admin-table-wrap admin-payment-table" role="region" aria-label="Payment history" tabIndex={0}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Student</th>
                  <th scope="col">Course</th>
                  <th scope="col" className="admin-numeric">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td><time dateTime={payment.paid_at}>{formatUtcDate(payment.paid_at)}</time></td>
                    <td>{payment.student}</td>
                    <td>{payment.course}</td>
                    <td className="admin-numeric"><b>{formatMoney(payment.amount)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <AdminPagination page={page} lastPage={lastPage} onChange={onPage} />
        </>
      ) : <p>No payments between these dates.</p>}
    </section>
  )
}

function ReportContent({ data, onPaymentPage }) {
  const { totals, by_category: categories, top_courses: courses, payments } = data
  const stats = [
    { label: 'Revenue', value: formatMoney(totals.revenue), note: plural(totals.sales, 'paid enrollment') },
    { label: 'New users', value: totals.new_users },
    { label: 'Enrollments', value: totals.enrollments },
    { label: 'Courses completed', value: totals.completions },
  ]

  return (
    <div className="admin-dashboard">
      <AdminStats items={stats} />
      <section className="admin-panel">
        <h2>Revenue by training area</h2>
        <BarList
          items={categories.map(({ category, revenue }) => ({ label: category, value: revenue }))}
          formatValue={formatMoney}
          empty="No recorded payments by training area in this period."
        />
      </section>
      <TopCourses courses={courses} empty="No courses had enrollments or payments in this period." />
      <PaymentHistory payments={payments} page={data.payment_page} lastPage={data.payment_last_page} onPage={onPaymentPage} />
    </div>
  )
}

export default function AdminReports() {
  const dispatch = useDispatch()
  const load = useSelector((state) => state.admin.reports)
  const [range, setRange] = useState(() => recentDates(90))
  const [revision, setRevision] = useState(0)
  const { from, to } = range
  const valid = isCalendarDate(from) && isCalendarDate(to) && from <= to
  const status = load.query === range ? load.status : 'idle'

  useEffect(() => {
    if (!valid) return
    const request = dispatch(loadAdminReports(range))
    return () => request.abort()
  }, [dispatch, range, revision, valid])

  function changeDate(event) {
    const { name, value } = event.target
    setRange((current) => ({ ...current, [name]: value, payment_page: 1 }))
  }

  return (
    <>
      <header className="admin-report-header">
        <h1>Reports</h1>
        <div className="admin-date-range" aria-label="Report dates in UTC" role="group">
          <label>From <input type="date" name="from" value={from} max={to} required aria-invalid={!valid} onChange={changeDate} /></label>
          <label>To <input type="date" name="to" value={to} min={from} required aria-invalid={!valid} onChange={changeDate} /></label>
        </div>
      </header>
      <div className="admin-report-presets" role="group" aria-label="Date presets">
        {presets.map(([days, label]) => {
          const preset = recentDates(days)
          return (
            <button key={days} type="button" aria-pressed={from === preset.from && to === preset.to} onClick={() => setRange(preset)}>
              {label}
            </button>
          )
        })}
      </div>
      {!valid ? <p className="admin-feedback admin-feedback-error" role="alert">Enter a valid start and end date. The end date must be on or after the start date.</p> : (
        <AdminDataState status={status} data={load.data} label="reports" onRetry={() => setRevision((value) => value + 1)}>
          {(data) => <ReportContent data={data} onPaymentPage={(page) => setRange((current) => ({ ...current, payment_page: page }))} />}
        </AdminDataState>
      )}
    </>
  )
}
