import Pagination from '../../components/Pagination.jsx'
import { usePages } from '../../utils/hooks.js'

export default function BarList({ items, maximum, formatValue = String, empty }) {
  const { shown, pages } = usePages(items)
  if (!items.length) return <p>{empty}</p>

  const scale = maximum ?? Math.max(1, ...items.map(({ value }) => value ?? 0))

  return (
    <>
    <ul className="admin-bar-list">
      {shown.map(({ id, label, value }) => (
        <li key={id ?? label}>
          <span>{label}</span>
          <strong>{value == null ? 'No data' : formatValue(value)}</strong>
          {value != null && (
            <span className="admin-bar-track" aria-hidden="true">
              <span style={{ width: `${100 * value / scale}%` }} />
            </span>
          )}
        </li>
      ))}
    </ul>
    <Pagination {...pages} />
    </>
  )
}
