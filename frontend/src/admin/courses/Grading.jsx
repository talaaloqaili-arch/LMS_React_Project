import { ClipboardCheck } from 'lucide-react'
import { useState } from 'react'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData.js'
import { usePages, useTitle } from '../../utils/hooks.js'
import GradeAttempt from './GradeAttempt'

// The written answers (scenario) that wait for a grade
export default function Grading() {
  useTitle('Grading')
  const { data: attempts, loading, error, reload } = useData('/admin/grading')
  const [saved, setSaved] = useState([]) // what was graded now: [{ id, student, score, passed }]

  // A graded answer leaves the list without asking the backend again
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

      {loading && <PageState text="Loading answers" />}
      {error && <LoadError title="Could not load the answers" error={error} reload={reload} />}
      {attempts && waiting.length === 0 && (
        <section className="page-state">
          <ClipboardCheck size={30} aria-hidden="true" />
          <h2>Everything is graded</h2>
          <p>New scenario answers appear here.</p>
        </section>
      )}
      {shown.map((attempt) => (
        <GradeAttempt key={attempt.id} attempt={attempt} onSaved={(result) => setSaved([...saved, { ...result, student: attempt.student }])} />
      ))}
      <Pagination {...pages} />
    </>
  )
}
