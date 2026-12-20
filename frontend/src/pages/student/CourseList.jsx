import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoadError from '../../components/LoadError'
import PageState from '../../components/PageState'
import Pagination from '../../components/Pagination'
import { useData } from '../../store/useData'
import { coursePrice, toQuery } from '../../utils/format.js'
import CatalogCourseCover from './CatalogCourseCover'
import './course-list.css'

const noFilters = { category: '', level: '', price: '', page: 1 }

// All the courses, with filters. The filters go to the backend in the address: /v1/courses?category=pos&price=free&page=1
// When a filter changes, the address changes, so useData loads the new courses by itself.
export default function CourseList() {
  const [filters, setFilters] = useState(noFilters)
  const { data: courses, loading, error, reload } = useData(`/v1/courses?${toQuery(filters)}`)
  const { data: categories } = useData('/v1/catalog/categories')

  // A new filter starts again from page 1
  const changeFilters = (changes) => setFilters({ ...filters, page: 1, ...changes })
  const { category, level, price } = filters
  const areas = [{ slug: '', name: 'All areas' }, ...(categories?.data ?? [])]

  return (
    <main className="container page course-catalog">
      <header className="catalog-page-header">
        <h1>Find your next course</h1>
      </header>

      <fieldset className="filters" aria-label="Course filters">
        <div className="chips" role="group" aria-label="Training area">
          {areas.map(({ slug, name }) => (
            <button key={slug} type="button" className={category === slug ? 'on' : ''} aria-pressed={category === slug} onClick={() => changeFilters({ category: slug })}>{name}</button>
          ))}
        </div>
        <div className="filter-selects">
          <select aria-label="Level" value={level} onChange={(event) => changeFilters({ level: event.target.value })}>
            <option value="">Any level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <select aria-label="Price" value={price} onChange={(event) => changeFilters({ price: event.target.value })}>
            <option value="">Free and premium</option>
            <option value="free">Free</option>
            <option value="paid">Premium</option>
          </select>
          {(category || level || price) && <button className="btn btn-ghost" type="button" onClick={() => setFilters(noFilters)}>Clear filters</button>}
        </div>
      </fieldset>

      <section aria-label="Course results">
        {loading && <PageState text="Loading courses" />}
        {error && <LoadError error={error} reload={reload} />}
        {courses && (
          <>
            <p className="course-list-count muted" role="status">{courses.meta.total} {courses.meta.total === 1 ? 'course' : 'courses'}</p>
            {courses.data.length === 0 && <p className="page-state">No courses match these filters</p>}
            <ul className="course-grid">
              {courses.data.map((course) => <li key={course.id}><CourseCard course={course} /></li>)}
            </ul>
            <Pagination page={courses.meta.current_page} lastPage={courses.meta.last_page} onChange={(page) => changeFilters({ page })} />
            {Object.values(results.filters).some(Boolean) && <p className="course-list-count muted" role="status">{meta.total} {meta.total === 1 ? 'course' : 'courses'}</p>}
            {results.data.length === 0 ? <p className="page-state">No courses match these filters</p> : (
              <ul className="course-grid">
                {results.data.map((course) => <li key={course.id}><CourseCard course={course} /></li>)}
              </ul>
            )}
            <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={(page) => showPage(results.filters, page)} />
          </>
        )}
      </section>
    </main>
  )
}

function CourseCard({ course }) {
  return (
    <Link className="course-card" to={`/courses/${course.id}`}>
      <div className="course-cover"><CatalogCourseCover course={course} /></div>
      <div className="course-info">
        <span className="course-area">{course.category.name}</span>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <div className="course-meta">{course.instructor.name}</div>
      </div>
      <div className="shelf-label">
        <strong className="shelf-price">{coursePrice(course)}</strong>
        <span className="shelf-details capital">{course.level}</span>
      </div>
    </Link>
  )
}
