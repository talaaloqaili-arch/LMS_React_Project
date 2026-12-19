// Tala: please add these 2 lines to App.jsx
//   import Grading from './instructor/Grading'
//   <Route path="grading" element={<Grading />} />     (inside the "/instructor" route, after "students")

import { ClipboardCheck } from 'lucide-react'
import { useState } from 'react'
import Pagination from '../components/Pagination'
import { usePages, useTitle } from '../utils/hooks.js'
import GradeAttempt from './GradeAttempt'
import { useApiResource } from './instructorApi'

export default function Grading() {
  useTitle('Grading')
  const { data: attempts, loading, error, reload } = useApiResource('/instructor/grading')
  const [saved, setSaved] = useState([]) // [{ id, student, score, passed }]

  const waiting = (attempts ?? []).filter((attempt) => !saved.some(({ id }) => id === attempt.id))
  const { shown, pages } = usePages(waiting)
  const last = saved.at(-1)

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Grading</h1>
          <p>Scenario answers wait here. The AI can suggest a grade, and you decide.</p>
        </div>
      </header>

      <p role="status">
        {last && (
          <span className={`tag ${last.passed ? 'tag-green' : 'tag-red'}`}>
            Grade saved. {last.student} got {last.score}% and {last.passed ? 'passed' : 'did not pass'}.
          </span>
        )}
      </p>

      {error ? (
        <section className="page-state" role="alert">
          <h2>Could not load the answers</h2>
          <p>{error}</p>
          <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
        </section>
      ) : loading ? (
        <section className="page-state" role="status">Loading answers…</section>
      ) : waiting.length === 0 ? (
        <section className="page-state">
          <ClipboardCheck size={30} aria-hidden="true" />
          <h2>Everything is graded</h2>
          <p>New scenario answers appear here.</p>
        </section>
      ) : (
        shown.map((attempt) => (
          <GradeAttempt key={attempt.id} attempt={attempt} onSaved={(result) => setSaved([...saved, { ...result, student: attempt.student }])} />
        ))
      )}
      <Pagination {...pages} />
    </>
  )
}
