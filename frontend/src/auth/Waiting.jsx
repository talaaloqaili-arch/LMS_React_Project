import { Hourglass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTitle } from '../utils/hooks.js'

// An instructor sees this page after he sends his request
export default function Waiting() {
  useTitle('Waiting for approval')
  return (
    <main className="floor-site page-state">
      <Hourglass size={40} aria-hidden="true" />
      <h1>An admin is checking your request</h1>
      <p>You can log in as soon as you are approved. Then your instructor dashboard opens.</p>
      <Link className="btn btn-primary" to="/login">Go to log in</Link>
    </main>
  )
}
