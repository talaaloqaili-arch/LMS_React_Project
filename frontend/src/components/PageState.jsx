import { Loader2 } from 'lucide-react'

export default function PageState({ text = 'Loading' }) {
  return (
    <div className="page-state" role="status">
      <Loader2 size={32} className="spin" aria-hidden="true" />
      <p>{text}</p>
    </div>
  )
}
