import { CHAPTERS } from './story'

// The links of the chapters, in the header. The link of the open chapter has a line under it.
export default function ChapterBar({ active, onOpen }) {
  return (
    <nav className="chapter-links" aria-label="Chapters">
      {CHAPTERS.map(({ id, name }, index) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={index === active ? 'step' : undefined}
          onClick={(event) => {
            event.preventDefault()
            onOpen(index)
          }}
        >
          {name}
        </a>
      ))}
    </nav>
  )
}
