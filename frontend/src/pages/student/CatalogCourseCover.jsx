import { useState } from 'react'

// The drawing of a course that has no uploaded image. Each training area has its own scene.
const THEMES = [
  { bg: '#2563EB', a: '#182230', b: '#D62839', c: '#FFFFFF' },
  { bg: '#182230', a: '#2563EB', b: '#D62839', c: '#F8FAFC' },
  { bg: '#D62839', a: '#182230', b: '#FFFFFF', c: '#FBD5D9' },
  { bg: '#D9E5FD', a: '#2563EB', b: '#D62839', c: '#182230' },
  { bg: '#10B981', a: '#182230', b: '#FFFFFF', c: '#CFF5E6' },
]

function ShelfScene({ t, n }) {
  const heights = [52, 74, 44, 66, 58, 80].map((h, i) => h - ((n * 7 + i * 5) % 18))
  return (
    <>
      {[92, 188].map((y, row) => (
        <g key={y}>
          {heights.map((h, i) => {
            const height = row ? heights[5 - i] : h
            const color = [t.b, t.c, t.a][(i + row + n) % 3]
            const x = 38 + i * 55
            return i % 2 ? (
              <rect key={i} x={x} y={y - height} width="42" height={height} rx="4" fill={color} />
            ) : (
              <path key={i} d={`M${x + 12} ${y - height}h16v12l10 12v${height - 24}h-36v-${height - 24}l10-12z`} fill={color} />
            )
          })}
          <rect x="20" y={y} width="360" height="10" fill={t.c} />
          {[60, 170, 280].map((x) => <rect key={x} x={x} y={y - 1} width="34" height="14" rx="2" fill={t.b} stroke={t.bg} strokeWidth="2" />)}
        </g>
      ))}
    </>
  )
}

function TillScene({ t, n }) {
  return (
    <>
      <path d="M110 150h180l26 70H84z" fill={t.a} />
      <rect x="128" y="48" width="144" height="92" rx="10" fill={t.c} />
      <rect x="140" y="60" width="120" height="50" rx="4" fill={t.bg} />
      <path d={`M150 ${96 - (n % 3) * 6}l24-14 22 10 26-20 28 8`} fill="none" stroke={t.b} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={126 + (i % 4) * 26} y={162 + Math.floor(i / 4) * 20} width="18" height="12" rx="3" fill={i === n % 8 ? t.b : t.c} />)}
      <path d="M296 40h56v118l-9-7-9 7-10-7-9 7-10-7-9 7z" fill={t.c === t.bg ? '#fff' : t.c} stroke={t.bg} strokeWidth="4" />
      {[58, 74, 90, 106].map((y, i) => <rect key={y} x="306" y={y} width={i % 2 ? 24 : 36} height="5" fill={t.a} />)}
      <rect x="236" y="162" width="46" height="32" rx="3" fill={t.b} />
    </>
  )
}

function TalkScene({ t, n }) {
  const flip = n % 2 === 1
  return (
    <g transform={flip ? 'translate(400 0) scale(-1 1)' : undefined}>
      <path d="M52 40h170a14 14 0 0 1 14 14v56a14 14 0 0 1-14 14H110l-30 26v-26H52a14 14 0 0 1-14-14V54a14 14 0 0 1 14-14z" fill={t.c} />
      {[62, 80, 98].map((y, i) => <rect key={y} x="60" y={y} width={[140, 110, 76][i]} height="8" rx="4" fill={t.a} />)}
      <path d="M186 116h150a14 14 0 0 1 14 14v46a14 14 0 0 1-14 14h-20v24l-28-24H186a14 14 0 0 1-14-14v-46a14 14 0 0 1 14-14z" fill={t.b} stroke={t.bg} strokeWidth="6" />
      <path d={flip ? 'M280 152l-14 14-26-28' : 'M244 152l14 14 26-28'} fill="none" stroke={t.b === '#FFFFFF' ? t.a : '#182230'} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

export default function CourseCover({ course }) {
  const [failedThumbnail, setFailedThumbnail] = useState(null)
  const thumbnail = course.thumbnail_path
  if (thumbnail && thumbnail !== failedThumbnail) {
    const source = /^(https?:\/\/|\/)/i.test(thumbnail) ? thumbnail : `/storage/${thumbnail}`
    return <img className="cover" src={source} alt="" loading="lazy" onError={() => setFailedThumbnail(thumbnail)} />
  }

  const t = THEMES[course.id % THEMES.length]
  const category = course.category?.slug ?? ''
  let Scene = ShelfScene
  if (/checkout|pos|operations/i.test(category)) Scene = TillScene
  if (/service|scenario/i.test(category)) Scene = TalkScene
  return (
    <svg className="cover" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="220" fill={t.bg} />
      <Scene t={t} n={course.id} />
    </svg>
  )
}
