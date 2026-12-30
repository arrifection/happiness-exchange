import { useRef, useState } from 'react'

import { apiUrl } from '../../lib/api.js'
import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

const INITIAL_FORM = {
  full_name: '',
  email: '',
  city: '',
  join_as: '',
  website: '',
}

export default function CommunityPage({ currentUser }) {
  const containerRef = useRef(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useScrollReveal(containerRef, [])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errorMessage) setErrorMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setSuccessMessage('')
    setErrorMessage('')

    try {
      const response = await fetch(apiUrl('/api/inquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form_type: 'community',
          ...form,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const detail = typeof data?.detail === 'string'
          ? data.detail
          : 'We could not send your request right now.'
        throw new Error(detail)
      }
      setSuccessMessage("Thank you for reaching out! 💜 We'll get in touch with you soon.")
      setForm(INITIAL_FORM)
    } catch (err) {
      setErrorMessage(
        err.message === 'Failed to fetch'
          ? 'We could not reach our server right now.'
          : err.message,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <MarketingLayout currentUser={currentUser}>
      <div className="page" ref={containerRef}>
        <h1 className="fx">Our Community</h1>
        <p className="lead fx">
          Happy Exchange is not just built by two people. It is built by everyone who believes in
          the power of helping others.
        </p>
        <p className="fx">
          We want this community to grow as big as possible. Whether you spread the word,
          volunteer, contribute skills, support the mission or simply believe in it, we want you to
          be part of this journey. Every person matters. Every contribution counts.{' '}
          <strong>There is room for you here.</strong> Let&apos;s grow together and remind people
          that kindness still exists.
        </p>

        <div className="mission fx">
          <div>
            <h3>Community Members</h3>
            <span className="badge">Opening soon</span>
            <p>Your name could be among the first.</p>
          </div>
          <div>
            <h3>Volunteers &amp; Contributors</h3>
            <span className="badge">Opening soon</span>
            <p>Your name could be among the first.</p>
          </div>
          <div>
            <h3>Partners &amp; Supporters</h3>
            <span className="badge">Opening soon</span>
            <p>Your name could be among the first.</p>
          </div>
        </div>

        <h2 className="fx">Request to join</h2>
        <form className="inquiry-form fx" onSubmit={handleSubmit}>
          <label htmlFor="community-full-name">
            Full name
            <input
              id="community-full-name"
              name="full_name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={form.full_name}
              onChange={handleChange}
            />
          </label>

          <label htmlFor="community-email">
            Email
            <input
              id="community-email"
              name="email"
              type="email"
              required
              maxLength={254}
              value={form.email}
              onChange={handleChange}
            />
          </label>

          <label htmlFor="community-city">
            City
            <input
              id="community-city"
              name="city"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.city}
              onChange={handleChange}
            />
          </label>

          <label htmlFor="community-join-as">
            I want to join as
            <select
              id="community-join-as"
              name="join_as"
              required
              value={form.join_as}
              onChange={handleChange}
            >
              <option value="">Choose</option>
              <option value="Community Member">Community Member</option>
              <option value="Volunteer / Contributor">Volunteer / Contributor</option>
              <option value="Partner / Supporter">Partner / Supporter</option>
            </select>
          </label>

          {/* Hidden spam-trap field */}
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="community-website">
              Website
              <input
                id="community-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={handleChange}
              />
            </label>
          </div>

          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Sending…' : 'Request to join'}
          </button>

          <p className="note">Your details are emailed to the Happy Exchange team.</p>

          {successMessage ? (
            <p className="ok" role="status">
              {successMessage}
            </p>
          ) : null}

          {errorMessage ? (
            <p className="err" role="alert">
              {errorMessage}{' '}
              You can also reach us directly at{' '}
              <a href="mailto:info@happyexchange.net">info@happyexchange.net</a> or on{' '}
              <a
                href="https://wa.me/923064227567"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
              .
            </p>
          ) : null}
        </form>
      </div>
    </MarketingLayout>
  )
}
