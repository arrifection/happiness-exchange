import { useRef } from 'react'
import { Link } from 'react-router-dom'

import MarketingLayout from '../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../components/marketing/useScrollReveal.js'

export default function PrivacyPage({ currentUser }) {
  const containerRef = useRef(null)
  useScrollReveal(containerRef, [])

  return (
    <MarketingLayout currentUser={currentUser}>
      <div className="page" ref={containerRef}>
        <article>
          <h1 className="fx">Privacy Policy</h1>
          <p className="lead fx">
            At Happiness Exchange, we respect your privacy. We only collect information necessary
            to provide a safe and reliable experience.
          </p>
          <p className="fx">
            We collect basic account details, listings, messages, and general location
            information.
          </p>
          <p className="fx">
            Your information is used to manage accounts, facilitate exchanges, and maintain
            platform safety.
          </p>
          <p className="fx">Your personal information is never sold or publicly shared.</p>
          <p className="fx">
            Your home address remains private and is only shared with authorized couriers when
            necessary.
          </p>
          <p className="fx">
            You can request account deletion or contact us with any privacy concerns.
          </p>
          <p className="fx">
            For questions, contact us at{' '}
            <a href="mailto:info@happyexchange.net">info@happyexchange.net</a> or visit our{' '}
            <Link to="/contact">Contact page</Link>.
          </p>

          <div className="actions fx">
            <Link className="btn" to="/contact">
              Contact Us
            </Link>
            <Link className="btn line" to="/">
              Back to Home
            </Link>
          </div>
        </article>
      </div>
    </MarketingLayout>
  )
}
