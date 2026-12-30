import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

import BrandMarkSvg from '../../components/BrandMarkSvg.jsx'
import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

export default function OurStoryPage({ currentUser }) {
  const containerRef = useRef(null)
  const journeyRef = useRef(null)
  const trailRef = useRef(null)

  useScrollReveal(containerRef, [])

  useEffect(() => {
    const journey = journeyRef.current
    const trail = trailRef.current
    if (!journey || !trail) return undefined

    const chapters = journey.querySelectorAll('.chap')
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      trail.style.transform = 'scaleY(1)'
      chapters.forEach((chap) => chap.classList.add('on'))
      return undefined
    }

    function updateTrail() {
      const rect = journey.getBoundingClientRect()
      const triggerY = window.innerHeight * 0.65
      const progress = Math.min(1, Math.max(0, (triggerY - rect.top) / Math.max(1, rect.height)))
      trail.style.transform = `scaleY(${progress})`
      chapters.forEach((chap) => {
        chap.classList.toggle('on', chap.getBoundingClientRect().top + 60 < triggerY)
      })
    }

    updateTrail()
    window.addEventListener('scroll', updateTrail, { passive: true })
    window.addEventListener('resize', updateTrail, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateTrail)
      window.removeEventListener('resize', updateTrail)
    }
  }, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div ref={containerRef}>
        <section className="hero phero">
          <div className="wrap narrow center">
            <div className="bob-logo rise">
              <BrandMarkSvg width={96} title="Happy Exchange" />
            </div>
            <p className="kicker rise d1">Our Story</p>
            <h1 className="rise d2">Why we built <span className="he-nowrap">Happy Exchange</span></h1>
            <p className="soft rise d3">Scroll to read it ↓</p>
          </div>
        </section>

        <div className="journey wrap" ref={journeyRef}>
          <i className="trail" ref={trailRef} aria-hidden="true" />

          <section className="chap">
            <span className="dot" aria-hidden="true" />
            <h2 className="fx">A simple thought</h2>
            <p className="fx quote">
              It started with a simple thought: everyone should have the opportunity to help
              someone and to receive help when they need it.
            </p>
            <p className="fx">
              We live in a world full of technology, social media and endless connections. We
              wanted to use that technology for something more human: to create a safe space where
              people could connect, share what they have, ask for what they need, and help one
              another.
            </p>
          </section>

          <section className="chap">
            <span className="dot" aria-hidden="true" />
            <h2 className="fx">Why we care</h2>
            <p className="fx quote">
              Because <strong>helping others is helping ourselves.</strong>
            </p>
            <p className="fx">
              When we help someone, we don&apos;t just make their day better. We feel something
              within ourselves too. We feel closer to a purpose bigger than us. Sometimes, we
              underestimate how much a small act of kindness can mean to another person.
            </p>
            <p className="fx smile">Make someone smile, and you will smile too.</p>
          </section>

          <section className="chap">
            <span className="dot" aria-hidden="true" />
            <h2 className="fx">The People Behind the Dream</h2>
            <p className="fx">Happy Exchange is a dream of two people come true.</p>
            <p className="fx">
              Happy Exchange was founded by <strong>Waqas Qasmi</strong>, with{' '}
              <strong>Sarah Ahmed as Co-Founder &amp; Technical Lead</strong>. Sarah developed the
              platform and also worked on its marketing and operations, with valuable technical
              guidance from <strong>Fahad Javed, our Technical Advisor</strong>.
            </p>
            <div className="team">
              <Link className="person fx" to="/people">
                <b>WQ</b>
                <h3>Waqas Qasmi</h3>
                <span>Founder</span>
              </Link>
              <Link className="person fx" to="/people">
                <b>SA</b>
                <h3>Sarah Ahmed</h3>
                <span>Co-Founder &amp; Technical Lead</span>
              </Link>
              <Link className="person fx" to="/people">
                <b>FJ</b>
                <h3>Fahad Javed</h3>
                <span>Technical Advisor</span>
              </Link>
            </div>
            <p className="fx">
              This journey has not been easy. We&apos;ve invested our days, nights, skills, time
              and money into making this dream real. Our family and friends have supported us along
              the way, and every little step forward has reminded us why we started.
            </p>
            <p className="fx">
              Connecting the right people is not always easy. But knowing that people have been able
              to find useful items and help through this platform makes every bit of effort
              worthwhile.
            </p>
            <p className="fx">
              <Link className="btn" to="/people">
                Meet the People Behind the Dream
              </Link>
            </p>
          </section>

          <section className="chap">
            <span className="dot" aria-hidden="true" />
            <h2 className="fx">Where We Want to Go</h2>
            <p className="fx quote">Our dream is much bigger than a website.</p>
            <p className="fx">
              We want people to remember Happy Exchange when they need something, instead of
              feeling helpless or assuming there is nowhere to turn.
            </p>
            <p className="fx">
              We want to expand beyond Pakistan and build a community that reaches people across
              borders.
            </p>
            <p className="fx">
              But we know this cannot happen through two people alone. It needs a community. It
              needs people who believe in this idea, support it, share it and become part of it.
            </p>
          </section>

          <section className="chap">
            <span className="dot" aria-hidden="true" />
            <h2 className="fx">Our Belief</h2>
            <p className="fx">
              Happy Exchange is a nonprofit, community-driven initiative built on one simple
              belief:
            </p>
            <p className="fx quote">Helping others is helping ourselves.</p>
            <p className="fx">
              We want to build trust, protect people&apos;s dignity, and remind everyone that
              goodness still exists in our society.
            </p>
            <p className="fx">
              Our journey has only just begun. And we hope you will be part of it.
            </p>
          </section>
        </div>

        <section className="sec tint">
          <div className="wrap narrow center">
            <h2 className="fx">What would you like to do next?</h2>
            <p className="note fx">Our Story — Written on 26 December 2026.</p>
            <div className="actions fx">
              <Link className="btn" to="/volunteer">
                Become part of it
              </Link>
              <Link className="btn line" to="/give">
                Give something
              </Link>
            </div>
          </div>
        </section>
      </div>
    </MarketingLayout>
  )
}
