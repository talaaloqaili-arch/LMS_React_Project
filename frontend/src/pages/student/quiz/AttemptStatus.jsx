import { CheckCircle, Clock, RotateCcw } from 'lucide-react'

export default function AttemptStatus({ attempt }) {
  if (attempt.status === 'needs_grading') return <span className="sq-badge"><Clock size={16} />Awaiting review</span>
  if (attempt.passed) return <span className="sq-badge sq-pass"><CheckCircle size={16} />Passed</span>
  return <span className="sq-badge sq-fail"><RotateCcw size={16} />Not passed</span>
}
