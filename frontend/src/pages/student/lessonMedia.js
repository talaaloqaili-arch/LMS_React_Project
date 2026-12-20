// A YouTube or Vimeo page cannot open inside our page. Their "embed" address can.
// https://www.youtube.com/watch?v=TwWUKQHd6HI  ->  https://www.youtube-nocookie.com/embed/TwWUKQHd6HI
// Any other address gives null, and LessonVideo shows it as a normal video file.
export function lessonEmbedUrl(url) {
  const youtube = url.match(/youtu.*(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`

  // A private Vimeo video has a second code: vimeo.com/123/abc
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:(?:\/|\?h=)(\w+))?/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}${vimeo[2] ? `?h=${vimeo[2]}` : ''}`

  return null
}
