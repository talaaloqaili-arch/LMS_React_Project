// Writes the report as CSV text: one line for each row, and a comma between the cells.

const COLUMNS = ['Section', 'Metric', 'Value', 'Training area', 'Course', 'Learners', 'Finished', 'Average progress (%)', 'Date (UTC)', 'Employee']

// Every cell is inside quotes, so a comma in a name does not break the line.
// Excel runs a text that starts with = + - or @ as a formula. The ' before it keeps it as text.
function cell(value) {
  let text = String(value ?? '')
  if (typeof value === 'string' && /^\s*[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

export function buildReportCsv(report, { from, to }) {
  const { totals, by_category: categories, top_courses: courses, completions } = report

  const rows = [
    { Section: 'Period summary', Metric: 'From (UTC)', Value: from },
    { Section: 'Period summary', Metric: 'To (UTC)', Value: to },
    { Section: 'Period summary', Metric: 'New accounts', Value: totals.new_users },
    { Section: 'Period summary', Metric: 'Course joins', Value: totals.enrollments },
    { Section: 'Period summary', Metric: 'Finished courses', Value: totals.completions },
    { Section: 'Period summary', Metric: 'Average test score (%)', Value: totals.average_score },
    { Section: 'Period summary', Metric: 'Tests passed (%)', Value: totals.pass_rate },
  ]
  for (const item of categories) {
    rows.push({ Section: 'By training area', 'Training area': item.category, Learners: item.enrollments, Finished: item.completions })
  }
  for (const course of courses) {
    rows.push({
      Section: 'Top courses', Course: course.title, Learners: course.students,
      Finished: course.completed, 'Average progress (%)': course.average_progress,
    })
  }
  rows.push({ Section: 'Finished courses', Metric: 'Number of finished courses', Value: completions.length })
  for (const completion of completions) {
    rows.push({
      Section: 'Finished courses', 'Date (UTC)': new Date(completion.completed_at).toISOString().slice(0, 10),
      Employee: completion.student, Course: completion.course,
    })
  }

  const lines = rows.map((row) => COLUMNS.map((column) => cell(row[column])).join(','))
  return [COLUMNS.map(cell).join(','), ...lines].join('\r\n') + '\r\n'
}
