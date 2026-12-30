import { useRef } from 'react'
import { Link } from 'react-router-dom'

import MarketingLayout from '../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../components/marketing/useScrollReveal.js'

export default function ContactPage({ currentUser }) {
  const containerRef = useRef(null)
  useScrollReveal(containerRef, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div className="page" ref={containerRef}>
        <article>
          <h1 className="fx">Contact Us</h1>
          <p className="lead fx">
            We&apos;re a small team building a trusted giving community in Pakistan and Saudi
            Arabia. We&apos;re always happy to hear from you!
          </p>

          <h2 className="fx">General Support</h2>
          <p className="fx">
            <strong>Email:</strong>{' '}
            <a href="mailto:info@happyexchange.net">info@happyexchange.net</a>
            <br />
            <strong>WhatsApp:</strong>{' '}
            <a
              href="https://wa.me/923064227567"
              target="_blank"
              rel="noopener noreferrer"
            >
              +92 306 4227567
            </a>
          </p>
          <p className="soft fx">We typically respond within 1–2 business days.</p>

          <h2 className="fx">Need Help?</h2>
          <p className="fx">
            When contacting us, please include your registered email and a short description of
            your issue. You can also share relevant screenshots if needed.
          </p>

          <h2 className="fx">Safety Concerns</h2>
          <p className="fx">
            For suspicious listings, harassment, or unsafe behaviour, contact us immediately. For
            urgent emergencies, please contact local authorities first.
          </p>

          <h2 className="fx">More Information</h2>
          <p className="fx">
            <Link to="/privacy">Privacy Policy</Link>
            {' · '}
            <Link to="/terms">Terms of Use</Link>
          </p>

          <div className="actions fx">
            <a className="btn" href="mailto:info@happyexchange.net">
              Email Us
            </a>
            <a
              className="btn warm"
              href="https://wa.me/923064227567"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            <Link className="btn line" to="/">
              Back to Home
            </Link>
          </div>
        </article>
      </div>
    </MarketingLayout>
  )
}
