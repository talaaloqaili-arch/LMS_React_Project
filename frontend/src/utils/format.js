const number = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, trailingZeroDisplay: 'stripIfInteger' })

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const utcDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'always', style: 'short' })

// 15 -> 15 JOD, 12.5 -> 12.50 JOD
export const formatMoney = (value) => `${number.format(value)} JOD`
export const formatDate = (value) => date.format(new Date(value))
export const formatUtcDate = (value) => utcDate.format(new Date(value))
export const formatPercent = (value) => value == null ? 'No data' : `${value}%`
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

export function initialsOf(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase()
}

export function timeAgo(value) {
  const timestamp = new Date(value)
  const minutes = Math.floor((Date.now() - timestamp) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return relativeTime.format(-minutes, 'minute')
  if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), 'hour')
  if (minutes < 43200) return relativeTime.format(-Math.floor(minutes / 1440), 'day')
  return formatDate(timestamp)
}

// The price of a course comes in fils (1 dinar = 1000 fils): 15000 -> 15 JOD
export function coursePrice(course) {
  if (course.price_minor === 0) return 'Free'
  return formatMoney(course.price_minor / 1000)
}

// Filters for an address, without the empty ones: { category: 'pos', level: '', page: 1 } -> "category=pos&page=1"
export function toQuery(filters) {
  const filled = Object.entries(filters).filter(([, value]) => value !== '')
  return new URLSearchParams(filled).toString()
}
