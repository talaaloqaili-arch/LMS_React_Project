// Gray boxes that show while the data of an admin page is loading. withStats adds the four boxes of the numbers.
export default function AdminLoading({ withStats = false }) {
  return (
    <div className="admin-loading" role="status">
      <span className="admin-visually-hidden">Loading…</span>
      <div className="admin-loading-layout" aria-hidden="true">
        {withStats && (
          <div className="admin-stats">
            {[1, 2, 3, 4].map((box) => <div className="admin-stat" key={box}><span /><span /></div>)}
          </div>
        )}
        <div className="admin-panel admin-loading-lines"><span /><span /><span /></div>
      </div>
    </div>
  )
}
