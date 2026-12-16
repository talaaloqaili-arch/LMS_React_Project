export default function AdminPagination({ page, lastPage, onChange }) {
  if (lastPage <= 1) return null

  return (
    <nav className="admin-pagination" aria-label="Pagination">
      <button className="admin-button admin-button-secondary" type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>Page {page} of {lastPage}</span>
      <button className="admin-button admin-button-secondary" type="button" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  )
}
