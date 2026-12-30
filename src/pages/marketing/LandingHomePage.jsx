import { useRef } from 'react'
import { Link } from 'react-router-dom'

import BrandMarkSvg from '../../components/BrandMarkSvg.jsx'
import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

export default function LandingHomePage({ currentUser }) {
  const containerRef = useRef(null)
  useScrollReveal(containerRef, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div ref={containerRef}>
        <section className="hero home">
          <div className="wrap center">
            <div className="bob-logo rise">
              <BrandMarkSvg width={92} title="Happy Exchange" />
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
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <h2 className="center fx">How it works</h2>
            <ol className="flow fx">
              <li style={{ '--i': 0 }}>
                <h3>Join</h3>
                <p>Create your free account.</p>
              </li>
              <li style={{ '--i': 1 }}>
                <h3>Post or browse</h3>
                <p>Share an item, or find one.</p>
              </li>
              <li style={{ '--i': 2 }}>
                <h3>Request</h3>
                <p>Ask, and wait for a yes.</p>
              </li>
              <li style={{ '--i': 3 }}>
                <h3>Receive</h3>
                <p>Our team helps arrange the handover.</p>
              </li>
            </ol>
            <p className="center fx">
              <Link className="more" to="/how-it-works">
                More about each step →
              </Link>
            </p>
          </div>
        </section>

        <section className="sec tint">
          <div className="wrap narrow center">
            <h2 className="belief fx">Helping others is helping ourselves.</h2>
            <p className="soft fx">
              Givers and receivers are equal members here. Nobody should feel embarrassed to ask.
            </p>
            <p className="fx">
              <Link className="more" to="/our-story">
                Why we started Happy Exchange →
              </Link>
            </p>
          </div>
        </section>

        <section className="grow">
          <div className="wrap narrow center fx">
            <h2>Grow with us</h2>
            <p>
              We are a small team with a big hope. Sharing our page or giving an hour really helps.
            </p>
            <p className="links3">
              <Link to="/community">Join the community</Link>
              <Link to="/volunteer">Volunteer</Link>
            </p>
          </div>
        </section>
      </div>
    </MarketingLayout>
  )
}
