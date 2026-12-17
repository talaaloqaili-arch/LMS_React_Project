import { useState } from 'react'
import { emptyFilters, loadCatalog, loadCategories } from './catalogApi'
import './course-list.css'

function CourseCard({ course }) {
  const formatter = new Intl.NumberFormat('en', { style: 'currency', currency: course.currency })
  const digits = formatter.resolvedOptions().maximumFractionDigits
  const price = course.price_minor === 0 ? 'Free' : formatter.format(course.price_minor / 10 ** digits)

  return (
    <li className="catalog-card">
      <p className="catalog-card__meta">{course.category.name} · <span className="capital">{course.level}</span></p>
      <h2>{course.title}</h2>
      <p className="muted">{course.description}</p>
      <div className="catalog-card__footer">
        <span>{course.instructor.name}</span>
        <strong>{price}</strong>
      </div>
    </li>
  )
}

export default function CourseList({ initialCatalog }) {
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [price, setPrice] = useState('')
  const [categories, setCategories] = useState(initialCatalog?.categories ?? null)
  const [results, setResults] = useState(initialCatalog?.results ? { ...initialCatalog.results, filters: emptyFilters } : null)
  const [error, setError] = useState(initialCatalog?.error ?? '')
  const [loading, setLoading] = useState(false)

  async function showPage(filters, page) {
    setLoading(true)
    setError('')
    try {
      const response = await loadCatalog(filters, page)
      setResults({ ...response, filters })
    } catch {
      setResults(null)
      setError('Could not load courses. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function retryCatalog() {
    const requests = [showPage({ category, level, price }, 1)]
    if (!categories) requests.push(loadCategories().then(setCategories))
    await Promise.allSettled(requests)
  }

  const meta = results?.meta

  return (
    <main className="container page course-catalog">
      <h1>Course catalog</h1>
      <form onSubmit={(event) => {
        event.preventDefault()
        showPage({ category, level, price }, 1)
      }}>
        <fieldset className="catalog-filters" disabled={loading}>
          <label>
            Category
            <select value={category} onChange={(event) => setCategory(event.target.value)} disabled={!categories}>
              <option value="">All categories</option>
              {categories?.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
            </select>
          </label>
          <label>
            Level
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              <option value="">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
          <label>
            Price
            <select value={price} onChange={(event) => setPrice(event.target.value)}>
              <option value="">All prices</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </label>
          <button className="catalog-button catalog-button--primary" type="submit">Apply filters</button>
          <button className="catalog-button" type="button" onClick={() => {
            setCategory('')
            setLevel('')
            setPrice('')
            showPage(emptyFilters, 1)
          }}>Clear</button>
        </fieldset>
      </form>
      {!categories && (initialCatalog || results || error) && (
        <p className="muted">Categories unavailable. <button type="button" className="catalog-button" disabled={loading} onClick={retryCatalog}>Retry</button></p>
      )}
      <section aria-label="Course results" aria-busy={loading}>
        {loading && <p role="status">Loading courses…</p>}
        {!loading && error && <p role="alert">{error} <button type="button" className="catalog-button" onClick={retryCatalog}>Retry</button></p>}
        {!loading && !results && !error && <button type="button" className="catalog-button" onClick={retryCatalog}>Load courses</button>}
        {!loading && results && (
          <>
            <p className="muted" role="status">{meta.total} {meta.total === 1 ? 'course' : 'courses'}</p>
            {results.data.length === 0 ? <p>No courses match these filters.</p> : (
              <ul className="catalog-grid">
                {results.data.map((course) => <CourseCard key={course.id} course={course} />)}
              </ul>
            )}
            {meta.last_page > 1 && (
              <nav className="catalog-pagination" aria-label="Course pages">
                <button className="catalog-button" type="button" disabled={meta.current_page <= 1}
                  onClick={() => showPage(results.filters, meta.current_page - 1)}>Previous</button>
                <span>Page {meta.current_page} of {meta.last_page}</span>
                <button className="catalog-button" type="button" disabled={meta.current_page >= meta.last_page}
                  onClick={() => showPage(results.filters, meta.current_page + 1)}>Next</button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  )
}
