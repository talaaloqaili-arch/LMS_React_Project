// Tala: App.jsx needs these lines
//   import PublicLayout from './layouts/PublicLayout'
//   import Landing from './pages/public/Landing'
//   <Route element={<PublicLayout />}>
//     <Route path="/" element={<Landing />} />
//   </Route>                                     (before the "Public pages" comment)
// The page also needs one package: npm install three

import '@fontsource-variable/archivo/standard-italic.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { playScan } from '../../utils/sounds.js'
import { SITE_NAME } from '../../utils/constants.js'
import { useTitle } from '../../utils/hooks.js'
import { useCourseData } from '../../store/useCourseData'
import ChapterBar from './landing/ChapterBar'
import { FeaturedCourses, TopInstructors } from './landing/LandingLists'
import './landing/landing-story.css'
import Replies from './landing/Replies'
import SoundButton from './landing/SoundButton'
import { CHAPTERS, CUSTOMERS } from './landing/story'

const SCENARIO = CHAPTERS.findIndex(({ id }) => id === 'scenario')
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
// The 3D part is big. If the visitor opens the landing page first, it starts to load before React draws the page.
const loadStage = () => import('./landing/stage/createStage.js')
if (window.location.pathname === '/') loadStage().catch(() => {})

// How much scroll is between two chapters
const chapterSize = () => window.innerHeight * 1.15

// One full screen that never moves. The scroll plays the story, like a short animated film.
export default function Landing() {
  useTitle('')
  const host = useRef(null)
  const stage = useRef(null)
  const bubble = useRef(null)
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const [customer, setCustomer] = useState(0)
  const catalog = useCourseData('/v1/catalog/landing').data?.data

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

  const nextCustomer = () => {
    const next = (customer + 1) % CUSTOMERS.length
    setCustomer(next)
    stage.current?.setCustomer(next, 1)
  }

  const { color, dark } = CHAPTERS[active]

  return (
    <main className={`story ${dark ? 'story-dark' : ''}`} style={{ height: `calc(100vh + ${(CHAPTERS.length - 1) * 115}vh)` }}>
      <div className={`story-screen on-${CHAPTERS[active].id}`} style={{ backgroundColor: color }}>
        <div ref={host} className={`stage ${ready ? 'ready' : ''}`} aria-hidden="true" />

        {CHAPTERS.map(({ id, title, text }, index) => {
          const Title = index === 0 ? 'h1' : 'h2'
          return (
            <section key={id} className={`chapter chapter-${id} ${index === active ? 'on' : ''}`} inert={index !== active}>
              <Title>{title.map((line) => <span key={line} className="line"><span>{line}</span></span>)}</Title>
              <div className="chapter-more">
                {text && <p>{text}</p>}
                {id === 'start' && <div className="row"><Link className="btn btn-primary btn-big" to="/register">Start learning</Link></div>}
                {id === 'scenario' && (
                  <Replies key={customer} customer={customer} onMood={(mood) => stage.current?.setCustomer(customer, mood)} onNext={nextCustomer} />
                )}
                {id === 'courses' && <FeaturedCourses courses={catalog?.featured_courses} />}
                {id === 'instructors' && <TopInstructors instructors={catalog?.top_instructors} />}
                {id === 'badge' && (
                  <div className="row">
                    <Link className="btn btn-navy btn-big" to="/register">I want to learn</Link>
                    <Link className="btn btn-big btn-white" to="/register?role=instructor">I want to teach</Link>
                  </div>
                )}
              </div>
            </section>
          )
        })}

        <div ref={bubble} className={`bubble ${active === SCENARIO ? 'on' : ''}`} aria-hidden={active !== SCENARIO}>
          <p key={customer}>{CUSTOMERS[customer].says}</p>
        </div>

        <ChapterBar active={active} onOpen={open} />
        <SoundButton />
      </div>
    </main>
  )
}
