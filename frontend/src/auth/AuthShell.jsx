import { useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import './auth.css'

export default function AuthShell({ title, text, children }) {
  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = title + ' | Floor Ready'
    return () => { document.title = previousTitle }
  }, [title])

  return (
    <main className="floor-auth">
      <div className="floor-auth-side" aria-hidden="true">
        <div className="floor-auth-pass">
          <span>Staff entrance</span>
          <strong>Clock in, learn, be ready for the floor.</strong>
          <div className="floor-auth-barcode" />
        </div>
      </div>
      <div className="floor-auth-content">
        <Link className="floor-auth-brand" to="/">
          <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
            <path d="M6 4h20l10 10v18a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="var(--auth-primary)" />
            <circle cx="26.5" cy="13" r="2.6" fill="#fff" />
            <path d="M10 22.5l5.6 5.6L27 19.5" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Floor Ready
        </Link>
        <h1>{title}</h1>
        {text && <p className="floor-auth-muted">{text}</p>}
        {children}
      </div>
    </main>
  )
}
