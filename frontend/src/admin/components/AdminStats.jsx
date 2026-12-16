export default function AdminStats({ items }) {
  return (
    <dl className="admin-stats">
      {items.map(({ label, value, note }) => (
        <div className="admin-stat" key={label}>
          <dt>{label}</dt>
          <dd><strong>{value}</strong>{note && <small>{note}</small>}</dd>
        </div>
      ))}
    </dl>
  )
}
