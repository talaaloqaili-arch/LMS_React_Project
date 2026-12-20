import '@fontsource-variable/archivo/standard-italic.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../store/useData'
import { useTitle } from '../../utils/hooks.js'
import ChapterBar from './landing/ChapterBar'
import { FeaturedCourses, TopInstructors } from './landing/LandingLists'
import './landing/landing-story.css'
import Replies from './landing/Replies'
import SoundButton from './landing/SoundButton'
import { CHAPTERS, CUSTOMERS } from './landing/story'
import { useStage } from './landing/useStage'

// One full screen that never moves. The scroll plays the story, like a short animated film.
export default function Landing() {
  useTitle('')
  const { host, bubble, active, ready, open, setCustomer } = useStage()
  const [customer, setCustomerNumber] = useState(0) // which customer talks in the "Customer" chapter
  const { data } = useData('/v1/catalog/landing')
  const catalog = data?.data

  const nextCustomer = () => {
    const next = (customer + 1) % CUSTOMERS.length
    setCustomerNumber(next)
    setCustomer(next, 1)
  }

  const { color, dark } = CHAPTERS[active]
  const isCustomer = CHAPTERS[active].id === 'scenario'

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
                  <Replies key={customer} customer={customer} onMood={(mood) => setCustomer(customer, mood)} onNext={nextCustomer} />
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

        <div ref={bubble} className={`bubble ${isCustomer ? 'on' : ''}`} aria-hidden={!isCustomer}>
          <p key={customer}>{CUSTOMERS[customer].says}</p>
        </div>

        <ChapterBar active={active} onOpen={open} />
        <SoundButton />
      </div>
    </main>
  )
}
