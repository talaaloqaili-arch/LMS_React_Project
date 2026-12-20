import { Download, Printer } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api.js'
import Pagination from '../../components/Pagination.jsx'
import { useData } from '../../store/useData.js'
import { formatMoney, formatUtcDate, plural } from '../../utils/format.js'
import { useTitle } from '../../utils/hooks.js'
import AdminError from '../components/AdminError.jsx'
import AdminLoading from '../components/AdminLoading.jsx'
import AdminStats from '../components/AdminStats.jsx'
import BarList from '../components/BarList.jsx'
import Toast from '../components/Toast.jsx'
import TopCourses from '../components/TopCourses.jsx'
import { buildReportCsv } from './reportCsv.js'

const PERIODS = [[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [365, 'Last year']]

// The date as 2026-12-20. daysAgo = 0 is today.
const dateText = (daysAgo) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

// The numbers between two dates. The admin can download them as a CSV file or print them.
export default function AdminReports() {
  useTitle('Reports')
  const [from, setFrom] = useState(dateText(89))
  const [to, setTo] = useState(dateText(0))
  const [page, setPage] = useState(1) // the page of the payments
  const [toast, setToast] = useState(null)

  const datesAreRight = from !== '' && to !== '' && from <= to
  const { data, loading, error, reload } = useData(datesAreRight ? `/admin/reports?from=${from}&to=${to}&payment_page=${page}` : null)

  const changeDates = (newFrom, newTo) => {
    setFrom(newFrom)
    setTo(newTo)
    setPage(1)
  }

  const exportCsv = async () => {
    try {
      // The page shows 5 payments, but the file has all of them
      const { data: report } = await api.get(`/admin/reports?from=${from}&to=${to}&all_payments=1`)
      const file = new Blob(['\uFEFF', buildReportCsv(report, { from, to })], { type: 'text/csv;charset=utf-8' })

      // The browser downloads a file when we click a link to it
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = `floor-ready-report-${from}-to-${to}.csv`
      link.click()
      setToast({ text: 'Report exported.' })
    } catch {
      setToast({ text: 'Could not export the report. Try again.', isError: true })
    }
  }

  return (
    <div className="admin-report">
      <header className="admin-report-header">
        <h1>Reports</h1>
        <div className="admin-date-range" aria-label="Report dates in UTC" role="group">
          <label>From <input type="date" value={from} max={to} required onChange={(event) => changeDates(event.target.value, to)} /></label>
          <label>To <input type="date" value={to} min={from} required onChange={(event) => changeDates(from, event.target.value)} /></label>
        </div>
      </header>

      <div className="admin-report-toolbar">
        <div className="admin-report-presets" role="group" aria-label="Date presets">
          {PERIODS.map(([days, label]) => (
            <button key={days} type="button" aria-pressed={from === dateText(days - 1) && to === dateText(0)} onClick={() => changeDates(dateText(days - 1), dateText(0))}>
              {label}
            </button>
          ))}
        </div>
        <div className="admin-report-actions">
          <button className="admin-button admin-button-secondary admin-toolbar-button" type="button" disabled={!data} onClick={exportCsv}>
            <Download size={18} aria-hidden="true" /> Export CSV
          </button>
          <button className="admin-button admin-button-secondary admin-toolbar-button" type="button" disabled={!data} onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" /> Print reports
          </button>
        </div>
      </div>

      {!datesAreRight && <p className="admin-feedback admin-feedback-error" role="alert">Enter a valid start and end date. The end date must be on or after the start date.</p>}
      {loading && <AdminLoading withStats />}
      {error && <AdminError error={error} reload={reload} />}
      {data && (
        <>
          <p className="admin-report-period">{formatUtcDate(from)} to {formatUtcDate(to)} (UTC)</p>
          <p className="admin-report-scope">Summaries cover the selected dates. The CSV file has every payment. Print shows the current payment page.</p>
          <ReportContent data={data} onPaymentPage={setPage} />
        </>
      )}
      <Toast message={toast} setMessage={setToast} />
    </div>
  )
}

function ReportContent({ data, onPaymentPage }) {
  const { totals, by_category: categories, top_courses: courses } = data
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
      <PaymentHistory report={data} onPage={onPaymentPage} />
    </div>
  )
}

function PaymentHistory({ report, onPage }) {
  const { payments, payment_page: page, payment_last_page: lastPage } = report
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
                    <td>{formatUtcDate(payment.paid_at)}</td>
                    <td>{payment.student}</td>
                    <td>{payment.course}</td>
                    <td className="admin-numeric"><b>{formatMoney(payment.amount)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} lastPage={lastPage} onChange={onPage} />
        </>
      ) : <p>No payments between these dates.</p>}
    </section>
  )
}
