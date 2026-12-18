export function lessonEmbedUrl(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\./, '')
  const [segment, second] = url.pathname.split('/').filter(Boolean)
  if (['youtu.be', 'youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
    const id = host === 'youtu.be' ? segment : (segment === 'watch' ? url.searchParams.get('v') : second)
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`
  }

  if (['vimeo.com', 'player.vimeo.com'].includes(host)) {
    const id = host === 'player.vimeo.com' ? second : segment
    const hash = url.searchParams.get('h') ?? (host === 'vimeo.com' ? second : null)
    if (id && /^\d+$/.test(id)) {
      return `https://player.vimeo.com/video/${id}${hash && /^[A-Za-z0-9]+$/.test(hash) ? `?h=${hash}` : ''}`
    }
  }

  return null
}
