export default function StudentProgress({ value, done }) {
  return (
    <>
      <span className={`progress${done ? ' done' : ''}`} aria-hidden="true"><span style={{ width: `${value}%` }} /></span>
      {done ? 'Completed' : `${value}%`}
    </>
  )
}
