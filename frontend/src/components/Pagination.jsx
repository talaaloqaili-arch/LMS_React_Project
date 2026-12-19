import { ArrowLeft, ArrowRight } from 'lucide-react'

// Two arrows under a long list. It is hidden when everything fits in one page.
export default function Pagination({ page, lastPage, onChange }) {
  if (lastPage <= 1) return null

  const open = (event, next) => {
    const list = event.currentTarget.closest('nav').parentElement
    onChange(next)
    // After a long page, go back to the start of the list
    if (list.getBoundingClientRect().top < 0) list.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={(event) => open(event, page - 1)}><ArrowLeft aria-hidden="true" /></button>
      <button type="button" aria-label="Next page" disabled={page >= lastPage} onClick={(event) => open(event, page + 1)}><ArrowRight aria-hidden="true" /></button>
    </nav>
  )
}
