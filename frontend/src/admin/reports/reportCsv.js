const columns = [
  ['section', 'Section'],
  ['metric', 'Metric'],
  ['value', 'Value'],
  ['category', 'Training area'],
  ['course', 'Course'],
  ['instructor', 'Instructor'],
  ['enrollments', 'Enrollments'],
  ['revenue', 'Revenue (USD)'],
  ['rating', 'Rating (out of 5)'],
  ['date', 'Payment date (UTC)'],
  ['student', 'Student'],
  ['amount', 'Payment amount (USD)'],
]

function csvCell(value) {
  const text = String(value ?? '')
  // Quoting alone does not stop spreadsheets interpreting a cell as a formula.
  const looksLikeFormula = /^(?:[\t\r\n]|[\p{White_Space}\p{Cc}\p{Cf}]*[=+\-@＝＋－＠])/u.test(text)
  const safe = typeof value === 'string' && looksLikeFormula ? `'${text}` : text
  return `"${safe.replaceAll('"', '""')}"`
}

export function paymentPageLabel(report) {
  return `Payment page ${report.payment_page} of ${report.payment_last_page}`
}

export function buildReportCsv(report, { from, to }) {
  const { totals, by_category: categories, top_courses: courses, payments } = report
  const summary = 'Period summary'
  const paymentPage = paymentPageLabel(report)
  const records = [
    { section: summary, metric: 'From (UTC)', value: from },
    { section: summary, metric: 'To (UTC)', value: to },
    { section: summary, metric: 'Revenue', revenue: totals.revenue },
    { section: summary, metric: 'Paid enrollments', value: totals.sales },
    { section: summary, metric: 'New users', value: totals.new_users },
    { section: summary, metric: 'Enrollments', value: totals.enrollments },
    { section: summary, metric: 'Courses completed', value: totals.completions },
    ...categories.map(({ category, revenue }) => ({ section: 'Revenue by training area', category, revenue })),
    ...courses.map(({ title, instructor, students, revenue, rating }) => ({
      section: 'Top courses', course: title, instructor, enrollments: students, revenue, rating,
    })),
    { section: paymentPage, metric: 'Payment rows on this page', value: payments.length },
    ...payments.map(({ paid_at, student, course, amount }) => ({
      section: paymentPage, date: new Date(paid_at).toISOString().slice(0, 10), student, course, amount,
    })),
  ]
  const rows = [
    columns.map(([, heading]) => heading),
    ...records.map((record) => columns.map(([key]) => record[key])),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
}
