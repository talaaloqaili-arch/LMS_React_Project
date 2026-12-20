// The data did not come. The button tries again.
export default function LoadError({ title, error, reload }) {
  return (
    <section className="page-state" role="alert">
      {title && <h2>{title}</h2>}
      <p>{error}</p>
      <button className="btn btn-ghost" type="button" onClick={reload}>Try again</button>
    </section>
  )
}
