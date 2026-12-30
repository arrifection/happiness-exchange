import { useMemo, useRef, useState } from 'react'

import { apiUrl } from '../../lib/api.js'
import BrandMarkSvg from '../../components/BrandMarkSvg.jsx'
import MarketingLayout from '../../components/marketing/MarketingLayout.jsx'
import {
  AmbassadorRoleIcon,
  MediaRoleIcon,
  SupportRoleIcon,
} from '../../components/marketing/MarketingIcons.jsx'
import { useScrollReveal } from '../../components/marketing/useScrollReveal.js'

const ROLES = [
  {
    id: 'Media & Awareness',
    tabLabel: 'Community Media & Awareness Volunteer',
    title: 'Community Media & Awareness Volunteer',
    description:
      'Regularly creates videos, reels, awareness content and stories. Work is credited; we hope to offer payment for ongoing contributions as we grow.',
    chips: ['Videos and reels', 'Awareness content', 'Stories'],
    Icon: MediaRoleIcon,
  },
  {
    id: 'Community Support',
    tabLabel: 'Community Support Volunteer',
    title: 'Community Support Volunteer',
    description:
      'Answers questions and messages, guides users, coordinates accepted requests and exchanges, and helps with delivery arrangements.',
    chips: ['Messages', 'Guiding users', 'Handovers'],
    Icon: SupportRoleIcon,
  },
  {
    id: 'Community Ambassador',
    tabLabel: 'Community Ambassador',
    title: 'Community Ambassador',
    description:
      'Well-connected locally; connects families, encourages sharing, helps list items, introduces the platform to schools, neighbourhoods and groups.',
    chips: ['Families', 'Schools', 'Neighbourhoods'],
    Icon: AmbassadorRoleIcon,
  },
]

const ALSO_WELCOME = [
  'Developers',
  'Designers',
  'Students',
  'Teachers',
  'Content creators',
  'Organisations',
  'People with ideas',
]

const INITIAL_FORM = {
  full_name: '',
  email: '',
  whatsapp: '',
  city: '',
  preferred_role: '',
  skills: '',
  why_join: '',
  website: '',
}

const PROGRESS_FIELDS = [
  'full_name',
  'email',
  'whatsapp',
  'city',
  'preferred_role',
  'skills',
  'why_join',
]

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })
}

export default function VolunteerPage({ currentUser }) {
  const containerRef = useRef(null)
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0)
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useScrollReveal(containerRef, [])

  const progress = useMemo(() => {
    const filled = PROGRESS_FIELDS.filter((key) => String(form[key] || '').trim().length > 0).length
    return filled / PROGRESS_FIELDS.length
  }, [form])

  const activeRole = ROLES[selectedRoleIndex]

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errorMessage) setErrorMessage('')
  }

  function handleApplyForRole(roleId) {
    setForm((current) => ({ ...current, preferred_role: roleId }))
    scrollToSection('apply')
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
          form_type: 'volunteer',
          ...form,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const detail = typeof data?.detail === 'string'
          ? data.detail
          : 'We could not send your application right now.'
        throw new Error(detail)
      }
      setSuccessMessage("Thank you for applying! 💜 We'll reach out to you soon.")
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
      <div ref={containerRef}>
        <section className="hero phero">
          <div className="wrap split">
            <div>
              <p className="kicker rise">Volunteer · Be part of the change</p>
              <h1 className="rise d1">
                Join us.
                <br />
                Find your <em>smile.</em>
              </h1>
              <p className="lead rise d2">
                Give a little of your time and skills. Make someone smile, and you will smile too.
              </p>
              <div className="actions rise d3">
                <button
                  type="button"
                  className="btn"
                  onClick={() => scrollToSection('roles')}
                >
                  Find your role
                </button>
                <button
                  type="button"
                  className="btn line"
                  onClick={() => scrollToSection('apply')}
                >
                  Apply now
                </button>
              </div>
            </div>

            <div className="art rise d2">
              <div className="halo" aria-hidden="true" />
              <div className="art-logo">
                <BrandMarkSvg width={210} className="w-full h-auto" title="Happy Exchange" />
              </div>
              <span className="float f1">Videos</span>
              <span className="float f2">Support</span>
              <span className="float f3">Outreach</span>
            </div>
          </div>
        </section>

        <section className="sec" id="roles">
          <div className="wrap">
            <div className="head center">
              <h2 className="fx">Which one sounds like you?</h2>
              <p className="soft fx">Tap a role to see what you would do.</p>
            </div>

            <div className="roles fx">
              <div className="tabs" role="tablist" aria-label="Volunteer roles">
                {ROLES.map((role, index) => {
                  const Icon = role.Icon
                  const isSelected = index === selectedRoleIndex
                  return (
                    <button
                      key={role.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className="role-tab"
                      onClick={() => setSelectedRoleIndex(index)}
                    >
                      <span className="ico">
                        <Icon />
                      </span>
                      <span>{role.tabLabel}</span>
                    </button>
                  )
                })}
              </div>

              <div className="panels">
                <div key={activeRole.id} className="panel" role="tabpanel">
                  <h3>{activeRole.title}</h3>
                  <p>{activeRole.description}</p>
                  <ul className="chips">
                    {activeRole.chips.map((chip) => (
                      <li key={chip}>{chip}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleApplyForRole(activeRole.id)}
                  >
                    Apply for this role
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec tint">
          <div className="wrap narrow center">
            <h2 className="fx">Also welcome</h2>
            <ul className="chips big">
              {ALSO_WELCOME.map((label, index) => (
                <li key={label} className="fx" style={{ transitionDelay: `${index * 0.1}s` }}>
                  {label}
                </li>
              ))}
            </ul>
            <p className="quote fx">
              &ldquo;There is no contribution too small when the purpose is meaningful.&rdquo;
            </p>
            <p className="soft fx">
              We want to recognise every contributor and pay ongoing roles where resources allow.
            </p>
          </div>
        </section>

        <section className="sec" id="apply">
          <div className="wrap narrow">
            <div className="applybox fx">
              <h2>Apply</h2>
              <p className="soft">A few details about you.</p>
              <div className="bar" aria-hidden="true">
                <i style={{ transform: `scaleX(${progress})` }} />
              </div>

              <form className="inquiry-form" onSubmit={handleSubmit}>
                <label htmlFor="volunteer-full-name">
                  Full name
                  <input
                    id="volunteer-full-name"
                    name="full_name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.full_name}
                    onChange={handleChange}
                  />
                </label>

                <label htmlFor="volunteer-email">
                  Email
                  <input
                    id="volunteer-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={handleChange}
                  />
                </label>

                <label htmlFor="volunteer-whatsapp">
                  WhatsApp
                  <input
                    id="volunteer-whatsapp"
                    name="whatsapp"
                    type="tel"
                    required
                    minLength={6}
                    maxLength={30}
                    value={form.whatsapp}
                    onChange={handleChange}
                  />
                </label>

                <label htmlFor="volunteer-city">
                  City
                  <input
                    id="volunteer-city"
                    name="city"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.city}
                    onChange={handleChange}
                  />
                </label>

                <label htmlFor="volunteer-role">
                  Preferred role
                  <select
                    id="volunteer-role"
                    name="preferred_role"
                    required
                    value={form.preferred_role}
                    onChange={handleChange}
                  >
                    <option value="">Choose</option>
                    <option value="Media & Awareness">Media &amp; Awareness</option>
                    <option value="Community Support">Community Support</option>
                    <option value="Community Ambassador">Community Ambassador</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label htmlFor="volunteer-skills">
                  Skills / experience
                  <textarea
                    id="volunteer-skills"
                    name="skills"
                    rows={3}
                    required
                    minLength={2}
                    maxLength={1500}
                    value={form.skills}
                    onChange={handleChange}
                  />
                </label>

                <label htmlFor="volunteer-why">
                  Why do you want to join?
                  <textarea
                    id="volunteer-why"
                    name="why_join"
                    rows={3}
                    required
                    minLength={2}
                    maxLength={1500}
                    value={form.why_join}
                    onChange={handleChange}
                  />
                </label>

                {/* Hidden spam-trap field */}
                <div className="hp-field" aria-hidden="true">
                  <label htmlFor="volunteer-website">
                    Website
                    <input
                      id="volunteer-website"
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
                  {submitting ? 'Sending…' : 'Become a Volunteer'}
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
          </div>
        </section>
      </div>
    </MarketingLayout>
  )
}
