import { BookOpen, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import Pagination from '../../components/Pagination'
import { usePages } from '../../utils/hooks.js'

// The tests of the course. QuizEditor.jsx creates and edits them.
export default function QuizzesPanel({ courseId, quizzes }) {
  const { shown, pages } = usePages(quizzes)
  const newTest = `/admin/courses/${courseId}/quiz`

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Assessments <span className="tag">{quizzes.length}</span></h2>
        <Link className="btn btn-ghost" to={newTest}><Plus size={16} /> Add test</Link>
      </div>
      {quizzes.length === 0 && <p className="muted">No assessments have been added to this course.</p>}
      <ul className="edit-list">
        {shown.map((quiz) => (
          <li key={quiz.id}>
            <BookOpen aria-hidden="true" />
            <div><strong>{quiz.title}</strong><small>{quiz.questions_count} questions · {quiz.attempts_count} attempts</small></div>
            <Link className="btn btn-ghost" to={newTest}><Plus size={16} /> Add test</Link>
            <Link className="btn btn-ghost" to={`${newTest}/${quiz.id}`}>Edit</Link>
          </li>
        ))}
      </ul>
      <Pagination {...pages} />
    </section>
  )
}
