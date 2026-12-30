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
              <span className="rise d2">Free</span>
              <i aria-hidden="true" />
              <span className="rise d3">Dignified</span>
              <i aria-hidden="true" />
              <span className="rise d4">Anonymous</span>
              <i aria-hidden="true" />
              <span className="rise d5">For everyone</span>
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
