import PageState from '../../../components/PageState'
import LearningHeader from './LearningHeader'

export default function LearningPage({ title, resource, children }) {
  const { data, loading, error, reload } = resource
  return (
    <main className="container page student-learning-page">
      <LearningHeader title={title} />
      {loading ? <PageState text={`Loading ${title.toLowerCase()}`} /> : error || !data?.data ? (
        <div className="page-state">
          <p role="alert">{error || 'Your learning data is unavailable'}</p>
          <button type="button" className="btn btn-ghost" onClick={reload}>Try again</button>
        </div>
      ) : children(data.data)}
    </main>
  )
}
