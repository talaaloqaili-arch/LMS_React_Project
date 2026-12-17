import { useState } from 'react'
import { emptyFilters, loadCatalog, loadCategories } from './catalogApi'
import CatalogCourseCover from './CatalogCourseCover'
import './course-list.css'

function CourseCard({ course }) {
  const formatter = new Intl.NumberFormat('en', { style: 'currency', currency: course.currency })
  const digits = formatter.resolvedOptions().maximumFractionDigits
  const price = course.price_minor === 0 ? 'Free' : formatter.format(course.price_minor / 10 ** digits)

  return (
    <li className="course-card">
      <div className="course-cover"><CatalogCourseCover course={course} /></div>
      <div className="course-info">
        <span className="course-area">{course.category.name}</span>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <div className="course-meta">{course.instructor.name}</div>
      </div>
      <div className="shelf-label">
        <strong className="shelf-price">{price}</strong>
        <span className="shelf-details capital">{course.level}</span>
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
      <h1>Find your next course</h1>
      <fieldset className="filters" aria-label="Course filters" disabled={loading}>
        <div className="chips" role="group" aria-label="Training area">
          <button type="button" className={category === '' ? 'on' : ''} aria-pressed={category === ''}
            onClick={() => {
              setCategory('')
              showPage({ category: '', level, price }, 1)
            }}>All areas</button>
          {categories?.map((item) => (
            <button key={item.slug} type="button" className={category === item.slug ? 'on' : ''}
              aria-pressed={category === item.slug} onClick={() => {
                setCategory(item.slug)
                showPage({ category: item.slug, level, price }, 1)
              }}>{item.name}</button>
          ))}
        </div>
        <div className="filter-selects">
          <select aria-label="Level" value={level} onChange={(event) => {
            const nextLevel = event.target.value
            setLevel(nextLevel)
            showPage({ category, level: nextLevel, price }, 1)
          }}>
            <option value="">Any level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <select aria-label="Price" value={price} onChange={(event) => {
            const nextPrice = event.target.value
            setPrice(nextPrice)
            showPage({ category, level, price: nextPrice }, 1)
          }}>
            <option value="">Free and premium</option>
            <option value="free">Free</option>
            <option value="paid">Premium</option>
          </select>
          {(category || level || price) && (
            <button className="btn btn-ghost" type="button" onClick={() => {
              setCategory('')
              setLevel('')
              setPrice('')
              showPage(emptyFilters, 1)
            }}>Clear filters</button>
          )}
        </div>
      </fieldset>
      {!categories && (initialCatalog || results || error) && (
        <p className="muted">Categories unavailable. <button type="button" className="btn btn-ghost" disabled={loading} onClick={retryCatalog}>Retry</button></p>
      )}
      <section aria-label="Course results" aria-busy={loading}>
        {loading && <p role="status">Loading courses…</p>}
        {!loading && error && <p role="alert">{error} <button type="button" className="btn btn-ghost" onClick={retryCatalog}>Retry</button></p>}
        {!loading && !results && !error && <button type="button" className="btn btn-ghost" onClick={retryCatalog}>Load courses</button>}
        {!loading && results && (
          <>
            <p className="course-list-count muted" role="status">{meta.total} {meta.total === 1 ? 'course' : 'courses'}</p>
            {results.data.length === 0 ? <p className="page-state">No courses match these filters.</p> : (
              <ul className="course-grid">
                {results.data.map((course) => <CourseCard key={course.id} course={course} />)}
              </ul>
            )}
            {meta.last_page > 1 && (
              <nav className="pagination" aria-label="Course pages">
                <button className="btn btn-ghost" type="button" disabled={meta.current_page <= 1}
                  onClick={() => showPage(results.filters, meta.current_page - 1)}>Previous</button>
                <span>Page {meta.current_page} of {meta.last_page}</span>
                <button className="btn btn-ghost" type="button" disabled={meta.current_page >= meta.last_page}
                  onClick={() => showPage(results.filters, meta.current_page + 1)}>Next</button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  )
}
