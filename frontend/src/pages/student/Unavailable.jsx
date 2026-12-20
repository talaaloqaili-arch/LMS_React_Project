import { Link } from 'react-router-dom'

// A full page that says: the data of this page did not come
export default function Unavailable({ title, error, reload, backTo, backText }) {
  return (
    <main className="container page page-state">
      <h1>{title}</h1>
      <p role="alert">{error}</p>
      <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>
      <Link to={backTo}>{backText}</Link>
    </main>
  )
}
