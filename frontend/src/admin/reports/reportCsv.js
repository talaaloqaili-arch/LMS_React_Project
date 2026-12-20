// Writes the report as CSV text: one line for each row, and a comma between the cells.

const COLUMNS = ['Section', 'Metric', 'Value', 'Training area', 'Course', 'Instructor', 'Enrollments', 'Revenue (JOD)', 'Rating (out of 5)', 'Payment date (UTC)', 'Student', 'Payment amount (JOD)']

// Every cell is inside quotes, so a comma in a name does not break the line.
// Excel runs a text that starts with = + - or @ as a formula. The ' before it keeps it as text.
function cell(value) {
  let text = String(value ?? '')
  if (typeof value === 'string' && /^\s*[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

export function buildReportCsv(report, { from, to }) {
  const { totals, by_category: categories, top_courses: courses, payments } = report

  const rows = [
    { Section: 'Period summary', Metric: 'From (UTC)', Value: from },
    { Section: 'Period summary', Metric: 'To (UTC)', Value: to },
    { Section: 'Period summary', Metric: 'Revenue', 'Revenue (JOD)': totals.revenue },
    { Section: 'Period summary', Metric: 'Paid enrollments', Value: totals.sales },
    { Section: 'Period summary', Metric: 'New users', Value: totals.new_users },
    { Section: 'Period summary', Metric: 'Enrollments', Value: totals.enrollments },
    { Section: 'Period summary', Metric: 'Courses completed', Value: totals.completions },
  ]
  for (const item of categories) {
    rows.push({ Section: 'Revenue by training area', 'Training area': item.category, 'Revenue (JOD)': item.revenue })
  }
  for (const course of courses) {
    rows.push({
      Section: 'Top courses', Course: course.title, Instructor: course.instructor, Enrollments: course.students,
      'Revenue (JOD)': course.revenue, 'Rating (out of 5)': course.rating,
    })
  }
  rows.push({ Section: 'Payments', Metric: 'Number of payments', Value: payments.length })
  for (const payment of payments) {
    rows.push({
      Section: 'Payments', 'Payment date (UTC)': new Date(payment.paid_at).toISOString().slice(0, 10),
      Student: payment.student, Course: payment.course, 'Payment amount (JOD)': payment.amount,
    })
  }

  const lines = rows.map((row) => COLUMNS.map((column) => cell(row[column])).join(','))
  return [COLUMNS.map(cell).join(','), ...lines].join('\r\n') + '\r\n'
}
