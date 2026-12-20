import assert from 'node:assert/strict'
import test from 'node:test'
import { buildReportCsv } from '../src/admin/reports/reportCsv.js'

const range = { from: '2026-12-01', to: '2026-12-17' }
const report = {
  totals: { revenue: 120, sales: 26, new_users: 5, enrollments: 28, completions: 8 },
  by_category: [{ category: 'Cashier, POS', revenue: 120 }],
  top_courses: [{ title: 'Receive "returns"', instructor: ' =1+1', students: 28, revenue: 120, rating: 4.8 }],
  payments: [{ paid_at: '2026-12-02T01:00:00+03:00', student: 'Student', course: '@course', amount: 15 }],
}

test('CSV includes period totals and the number of payments', () => {
  const csv = buildReportCsv(report, range)

  assert.ok(csv.includes('"Period summary","From (UTC)","2026-12-01"'))
  assert.ok(csv.includes('"Period summary","To (UTC)","2026-12-17"'))
  assert.ok(csv.includes('"Period summary","Paid enrollments","26"'))
  assert.ok(csv.includes('"Payments","Number of payments","1"'))
})

test('CSV escapes delimiters, quotes, and spreadsheet formulas in text cells', () => {
  const csv = buildReportCsv(report, range)

  assert.ok(csv.includes('"Cashier, POS"'))
  assert.ok(csv.includes(`"Receive ""returns""","' =1+1","28","120","4.8"`))
  assert.ok(csv.includes(`"'@course"`))
  assert.ok(csv.includes(`"2026-12-01","Student","15"\r\n`))
})
