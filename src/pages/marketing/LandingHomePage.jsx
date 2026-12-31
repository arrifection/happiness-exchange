import { useRef } from 'react'
import { Link } from 'react-router-dom'

import BrandMarkSvg from '../../components/BrandMarkSvg.jsx'
import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

const ACTIVITIES = [
  {
    step: '01',
    title: 'Give something you no longer need',
    description:
      'Snap a quick photo, set your general area, and let someone nearby give it a second life.',
    to: '/give',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
        <path d="M2 7h20v5H2zM12 22V7" />
        <path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z" />
      </svg>
    ),
  },
  {
    step: '02',
    title: 'Ask for something you need',
    description:
      'Browse available listings or post a need request with dignity. Your home address stays private.',
    to: '/needs',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-7-4.4-9.2-8.7C1 8.8 3.2 5 7 5c2.1 0 3.7 1.1 5 2.8C13.3 6.1 14.9 5 17 5c3.8 0 6 3.8 4.2 7.3C19 16.6 12 21 12 21Z" />
      </svg>
    ),
  },
  {
    step: '03',
    title: 'Exchange something useful',
    description:
      'Propose a fair swap with another member. When accepted, our team helps arrange the handover.',
    to: '/swaps',
    icon: (
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m17 3 4 4-4 4" />
        <path d="M3 7h18" />
        <path d="m7 21-4-4 4-4" />
        <path d="M21 17H3" />
      </svg>
    ),
  },
]

const VOLUNTEER_PREVIEW_ROLES = [
  'Media & Awareness',
  'Community Support',
  'Community Ambassador',
]

const COMMUNITY_VALUES = [
  {
    title: 'Everyone is equal',
    description: 'Givers and receivers belong to the same community, treated with dignity and care.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-7-4.4-9.2-8.7C1 8.8 3.2 5 7 5c2.1 0 3.7 1.1 5 2.8C13.3 6.1 14.9 5 17 5c3.8 0 6 3.8 4.2 7.3C19 16.6 12 21 12 21Z" />
      </svg>
    ),
  },
  {
    title: 'Privacy comes first',
    description: 'Home addresses stay private, and our team helps coordinate approved handovers.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Room for everyone',
    description: 'Share an item, spread the word, or lend your time and skills whenever you can.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="10" r="2.5" />
        <path d="M3 20c0-4 2.7-6 6-6s6 2 6 6M15 16c1-.5 2-.7 3-.7 2 0 3 1.4 3 4.7" />
      </svg>
    ),
  },
]

export default function LandingHomePage({ currentUser }) {
  const containerRef = useRef(null)
  useScrollReveal(containerRef, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div ref={containerRef}>
        {/* Section 1: Hero */}
        <section className="hero home">
          <div className="wrap center">
            <div className="bob-logo rise">
              <BrandMarkSvg width={88} title="Happy Exchange" />
            </div>
            <h1 className="rise d1">
              Share what you can.
              <br />
              Ask for what <em>you need.</em>
            </h1>
            <p className="lead rise d2">
              A free place for everyone to give, ask for and exchange useful things.
            </p>
            <p className="rhythm">
              <span className="rise d2 rhythm-item">
                <svg className="rhythm-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
                  <path d="M2 7h20v5H2zM12 22V7" />
                  <path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z" />
                </svg>
                <span>Free</span>
              </span>
              <i aria-hidden="true" />
              <span className="rise d3 rhythm-item">
                <svg className="rhythm-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 21s-7-4.4-9.2-8.7C1 8.8 3.2 5 7 5c2.1 0 3.7 1.1 5 2.8C13.3 6.1 14.9 5 17 5c3.8 0 6 3.8 4.2 7.3C19 16.6 12 21 12 21Z" />
                </svg>
                <span>Dignified</span>
              </span>
              <i aria-hidden="true" />
              <span className="rise d4 rhythm-item">
                <svg className="rhythm-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>Anonymous</span>
              </span>
              <i aria-hidden="true" />
              <span className="rise d5 rhythm-item">
                <svg className="rhythm-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="8" r="3" />
                  <circle cx="17" cy="10" r="2.5" />
                  <path d="M3 20c0-4 2.7-6 6-6s6 2 6 6M15 16c1-.5 2-.7 3-.7 2 0 3 1.4 3 4.7" />
                </svg>
                <span>For everyone</span>
              </span>
            </p>
            <div className="actions rise d4">
              <Link className="btn" to="/give">
                Give
              </Link>
              <Link className="btn warm" to="/needs">
                Ask
              </Link>
              <Link className="btn line" to="/swaps">
                Exchange
              </Link>
            </div>
            <div className="hm-hero-subaction rise d5">
              <Link to="/give" className="hm-list-link">
                <span aria-hidden="true">+</span> List an Item
              </Link>
            </div>
          </div>
        </section>

        {/* Section 2: How Happy Exchange Works */}
        <section className="sec tint">
          <div className="wrap">
            <div className="head center fx">
              <p className="kicker">Simple &amp; safe</p>
              <h2>How Happy Exchange works</h2>
              <p className="soft">
                Three ways to participate — all free, respectful, and coordinated with care.
              </p>
            </div>

            <div className="hm-activities fx">
              {ACTIVITIES.map((act) => (
                <Link key={act.step} to={act.to} className="hm-activity-card">
                  <div className="hm-activity-top">
                    <span className="hm-activity-icon">{act.icon}</span>
                    <span className="hm-activity-step">{act.step}</span>
                  </div>
                  <h3>{act.title}</h3>
                  <p>{act.description}</p>
                </Link>
              ))}
            </div>

            <p className="center fx hm-sec-cta">
              <Link className="btn line" to="/how-it-works">
                See How It Works
              </Link>
            </p>
          </div>
        </section>

        {/* Section 4: Our Story (editorial split — distinct layout) */}
        <section className="sec">
          <div className="wrap hm-story-split">
            <div className="hm-story-pull fx">
              <p className="kicker">Our Story</p>
              <h2 className="belief">Helping others is helping ourselves.</h2>
              <p className="smile">Make someone smile, and you will smile too.</p>
            </div>
            <div className="hm-story-copy fx">
              <p>
                Happy Exchange started with a simple thought: everyone should have the chance to
                help someone, and to ask for help when they need it without feeling embarrassed.
              </p>
              <p className="soft">
                Useful things sit unused while neighbours could really use them. We built a quiet,
                dignified space to connect givers and receivers while keeping personal addresses
                private.
              </p>
              <Link className="more" to="/our-story">
                Read Our Story →
              </Link>
            </div>
          </div>
        </section>

        {/* Section 5: Community (real backend stats only — zero invented claims) */}
        <section className="sec tint">
          <div className="wrap hm-community-wrap">
            <div className="hm-community-text fx">
              <p className="kicker">Community</p>
              <h2>Built by people who care</h2>
              <p className="soft">
                Givers and receivers are equal members here. Whether you share an item, spread the
                word, or contribute your skills, there is room for you in this community.
              </p>
              <Link className="btn line" to="/community">
                Explore Our Community
              </Link>
            </div>

            <div className="hm-community-pillars fx" aria-label="Community values">
              {COMMUNITY_VALUES.map((item) => (
                <div key={item.title} className="hm-pillar-row">
                  <span className="hm-pillar-icon">{item.icon}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 6: Volunteer */}
        <section className="sec">
          <div className="wrap hm-volunteer-split">
            <div className="hm-volunteer-copy fx">
              <p className="kicker">Volunteer</p>
              <h2>Give a little time. Make a real difference.</h2>
              <p className="soft">
                We are a small team with a big hope. Volunteers help us create awareness, support
                members, coordinate handovers, and reach more families.
              </p>
              <Link className="btn warm" to="/volunteer">
                Become a Volunteer
              </Link>
            </div>
            <div className="hm-volunteer-roles fx">
              {VOLUNTEER_PREVIEW_ROLES.map((role) => (
                <Link key={role} to="/volunteer" className="hm-role-pill">
                  <span className="hm-role-dot" aria-hidden="true" />
                  <span>{role}</span>
                  <span className="hm-role-arrow" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Final Call to Action */}
        <section className="sec hm-final-cta">
          <div className="wrap">
            <div className="hm-cta-band center fx">
              <h2>Have something to share? Someone might need exactly what you have.</h2>
              <p>Join in — whether you are giving, asking, or exchanging something useful today.</p>
              <div className="actions">
                <Link className="btn warm" to="/give">
                  Give
                </Link>
                <Link className="btn hm-cta-light" to="/needs">
                  Ask
                </Link>
                <Link className="btn hm-cta-outline" to="/swaps">
                  Exchange
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MarketingLayout>
  )
}
