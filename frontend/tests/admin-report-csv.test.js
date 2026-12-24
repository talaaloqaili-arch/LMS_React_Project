import assert from 'node:assert/strict'
import test from 'node:test'
import { buildReportCsv } from '../src/admin/reports/reportCsv.js'

const range = { from: '2026-12-01', to: '2026-12-17' }
const report = {
  totals: { new_users: 5, enrollments: 28, completions: 8, average_score: 76.5, pass_rate: 80 },
  by_category: [{ category: 'Cashier, POS', enrollments: 20, completions: 6 }],
  top_courses: [{ title: 'Receive "returns"', students: 28, completed: 8, average_progress: 61 }],
  completions: [{ completed_at: '2026-12-02T01:00:00+03:00', student: ' =1+1', course: '@course' }],
}

test('CSV includes period totals and the number of finished courses', () => {
  const csv = buildReportCsv(report, range)

  assert.ok(csv.includes('"Period summary","From (UTC)","2026-12-01"'))
  assert.ok(csv.includes('"Period summary","To (UTC)","2026-12-17"'))
  assert.ok(csv.includes('"Period summary","Finished courses","8"'))
  assert.ok(csv.includes('"Period summary","Average test score (%)","76.5"'))
  assert.ok(csv.includes('"Finished courses","Number of finished courses","1"'))
})

test('CSV escapes delimiters, quotes, and spreadsheet formulas in text cells', () => {
  const csv = buildReportCsv(report, range)

  assert.ok(csv.includes('"Cashier, POS","","20","6"'))
  assert.ok(csv.includes(`"Receive ""returns""","28","8","61"`))
  assert.ok(csv.includes(`"'@course"`))
  assert.ok(csv.includes(`"2026-12-01","' =1+1"\r\n`))
})
