import { lessonEmbedUrl } from './lessonMedia'

export default function LessonVideo({ url, title }) {
  if (!url) return <p className="muted">No video is available for this lesson.</p>

  const embed = lessonEmbedUrl(url)
  return (
    <div className="student-lesson-video">
      {embed ? (
        <iframe src={embed} title={title} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <video controls preload="metadata" src={url} aria-label={title} />
      )}
    </div>
  )
}
