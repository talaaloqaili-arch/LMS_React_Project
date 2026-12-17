import { Link } from 'react-router-dom'
import { SITE_NAME } from '../utils/constants.js'

// A store price tag with a check cut into it
export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label={`${SITE_NAME}, home`}>
      <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
        <path d="M6 4h20l10 10v18a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="var(--red)" />
        <circle cx="26.5" cy="13" r="2.6" fill="#fff" />
        <path d="M10 22.5l5.6 5.6L27 19.5" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{SITE_NAME}</span>
    </Link>
  )
}
