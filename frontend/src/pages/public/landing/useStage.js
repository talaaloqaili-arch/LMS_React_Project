import { useCallback, useEffect, useRef, useState } from 'react'
import { playScan } from '../../../utils/sounds.js'
import { SITE_NAME } from '../../../utils/constants.js'
import { CHAPTERS } from './story'

// Everything that moves in the landing page is here, so Landing.jsx has only the text and the buttons.
// The scroll position decides the open chapter, and the 3D scene (stage/createStage.js) follows it.

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
// The 3D part is big. If the visitor opens the landing page first, it starts to load before React draws the page.
const loadStage = () => import('./stage/createStage.js')
if (window.location.pathname === '/') loadStage().catch(() => {})

// How much scroll is between two chapters
const chapterSize = () => window.innerHeight * 1.15

export function useStage() {
  const host = useRef(null) // the <div> of the 3D scene
  const bubble = useRef(null) // the words above the head of the customer
  const stage = useRef(null)
  const [active, setActive] = useState(0) // the number of the open chapter
  const [ready, setReady] = useState(false)

  const open = useCallback((index, behavior = still ? 'instant' : 'smooth') => {
    window.scrollTo({ top: index * chapterSize(), behavior })
  }, [])

  useEffect(() => {
    let frame
    let closed = false
    let last = performance.now()
    const progress = () => Math.min(CHAPTERS.length - 1, window.scrollY / chapterSize())

    const onScroll = () => {
      setActive(Math.round(progress()))
      stage.current?.setProgress(progress())
    }
    const onPointer = (event) => stage.current?.setPointer((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2)
    const onResize = () => stage.current?.resize(window.innerWidth, window.innerHeight)

    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      const delta = Math.min((now - last) / 1000, 0.05)
      last = now
      stage.current.render(delta)
      const head = stage.current.customerHead()
      if (bubble.current) bubble.current.style.translate = `${head.x}px ${head.y}px`
    }

    // The text shows first, then the 3D scene. React opens the page two times in development, and "closed" stops the first one.
    loadStage()
      .then(({ createStage }) => (closed ? null : createStage(host.current, { siteName: SITE_NAME, still, onScan: (isLoud) => isLoud && playScan() })))
      .then((created) => {
        if (!created) return
        if (closed) return created.dispose()
        stage.current = created
        onResize()
        onScroll()
        setReady(true)
        last = performance.now()
        frame = requestAnimationFrame(loop)
      })
      .catch(() => {}) // without WebGL the page still works as text

    // A link from another page, like /#scenario
    const linked = CHAPTERS.findIndex(({ id }) => `#${id}` === window.location.hash)
    if (linked > 0) open(linked, 'instant')

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      closed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('resize', onResize)
      stage.current?.dispose()
      stage.current = null
      window.scrollTo({ top: 0, behavior: 'instant' }) // the next page opens from its top
    }
  }, [open])

  // The arrow keys move between the chapters
  useEffect(() => {
    const onKey = (event) => {
      const step = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key]
      if (!step) return
      event.preventDefault()
      open(Math.min(CHAPTERS.length - 1, Math.max(0, active + step)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, open])

  return {
    host,
    bubble,
    active,
    ready,
    open,
    setCustomer: (customer, mood) => stage.current?.setCustomer(customer, mood),
  }
}
