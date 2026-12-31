import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { RatingStars, ReviewEmptyState, StarRatingDisplay } from '../components/reputation.jsx'
import TrustBadge from '../components/TrustBadge.jsx'
import LevelProgressBar from '../components/LevelProgressBar.jsx'
import LocationSelector from '../components/LocationSelector.jsx'
import { Button, Surface, TextField } from '../components/ui.jsx'
import CountrySelect from '../components/CountrySelect.jsx'
import { DEFAULT_COUNTRY, readLocationPreferences, writeLocationPreferences } from '../lib/locations.js'
import { userNeedsWhatsApp, validateWhatsAppInput } from '../lib/whatsappRequirement.js'

function GearIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  )
}

function UserIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0" />
    </svg>
  )
}

function BellIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
    </svg>
  )
}

function MapPinIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
    </svg>
  )
}

function ShieldIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    </svg>
  )
}

function LockIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
  )
}

function IconChip({ children, tone = 'purple' }) {
  const toneClass =
    tone === 'yellow'
      ? 'bg-[#fff6d6] text-[#8a6500] dark:bg-[#3d3520] dark:text-he-yellow'
      : 'bg-he-surface-soft text-he-purple dark:bg-[#2d2640] dark:text-[#c4b5fd]'
  return (
    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 sm:rounded-2xl ${toneClass}`}>
      {children}
    </span>
  )
}

function formatProfileDate(value) {
  if (!value) return 'Not available'
  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return 'Not available'
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(parsedDate)
}

function formatReviewDate(value) {
  if (!value) return 'Recently'
  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) return 'Recently'
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(parsedDate)
}

export default function ProfilePage({
  currentUser,
  myReputation,
  loadingReputation,
  reputationError,
  profileReviews,
  loadingProfileReviews,
  profileReviewsError,
  onUpdateProfile,
  profileUpdating,
  profileMessage,
  profileError,
  onUpdateWhatsApp,
  whatsappUpdating,
  whatsappMessage,
  whatsappError,
  onUpdateCountry,
  countryUpdating,
  countryMessage,
  countryError,
  onLogout,
  onDeleteAccount,
  accountDeleting,
  accountDeleteError,
  myItems,
  myRequests,
  onLocationPrefsUpdated,
}) {
  const [activeSection, setActiveSection] = useState('personal')
  const [accountMgmtOpen, setAccountMgmtOpen] = useState(false)
  const [name, setName] = useState(currentUser?.name || '')
  const [whatsappNumber, setWhatsappNumber] = useState(currentUser?.whatsapp_number || '')
  const [country, setCountry] = useState(currentUser?.country || DEFAULT_COUNTRY)
  const [whatsappInputError, setWhatsappInputError] = useState('')
  const [nameError, setNameError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [locationPrefs, setLocationPrefs] = useState(() => readLocationPreferences())
  const location = useLocation()
  const navigate = useNavigate()
  const whatsappRequired = userNeedsWhatsApp(currentUser) || Boolean(location.state?.whatsappRequired)
  const returnTo = typeof location.state?.returnTo === 'string' ? location.state.returnTo : ''
  const resumeSwapItemId = location.state?.resumeSwapItemId || null

  useEffect(() => {
    setName(currentUser?.name || '')
    setWhatsappNumber(currentUser?.whatsapp_number || '')
    setCountry(currentUser?.country || DEFAULT_COUNTRY)
    setNameError('')
  }, [currentUser?.name, currentUser?.whatsapp_number, currentUser?.country])

  useEffect(() => {
    if (whatsappRequired) {
      setActiveSection('personal')
    }
  }, [whatsappRequired])

  const joinedLabel = useMemo(
    () => formatProfileDate(currentUser?.created_at),
    [currentUser?.created_at],
  )
  const normalizedName = name.trim().replace(/\s+/g, ' ')

  function validateName(value) {
    const trimmed = value.trim().replace(/\s+/g, ' ')
    if (trimmed.length < 2) {
      return 'Username must be at least 2 characters long.'
    }
    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextError = validateName(name)
    setNameError(nextError)
    if (nextError) return
    await onUpdateProfile(name)
  }

  async function handleWhatsAppSubmit(event) {
    event.preventDefault()
    const nextError = validateWhatsAppInput(whatsappNumber)
    if (nextError) {
      setWhatsappInputError(nextError)
      return
    }
    setWhatsappInputError('')
    const updated = await onUpdateWhatsApp?.(whatsappNumber.trim())
    if (updated && returnTo) {
      navigate(returnTo, {
        replace: true,
        state: resumeSwapItemId ? { resumeSwapItemId } : undefined,
      })
    }
  }

  async function handleCountrySubmit(event) {
    event.preventDefault()
    await onUpdateCountry?.(country)
  }

  const usernameLocked = !currentUser.can_change_username
  const helperMessage = usernameLocked
    ? 'Username can only be changed during the first 7 days after signup.'
    : currentUser.username_change_deadline
      ? `You can change your username until ${formatProfileDate(currentUser.username_change_deadline)}.`
      : 'You can update your username for 7 days after signup.'

  const itemsSharedCount = myItems?.length || 0
  const requestedCount = myRequests?.length || 0
  const completedSharedCount = myReputation?.completed_shared_count || 0
  const completedReceivedCount = myReputation?.completed_received_count || 0
  const completedExchangesCount = myReputation?.completed_exchange_count || 0
  const reviewCount = myReputation?.review_count || 0
  const averageRating = myReputation?.average_rating || 0
  const trustScore = myReputation?.trust_score || 0
  const level = myReputation?.level || 'New Member'
  const nextLevelPts = myReputation?.next_level_points

  return (
    <div className="space-y-3 pb-6 md:mx-auto md:max-w-4xl sm:space-y-5 md:space-y-6">
      {/* Page Title with Settings Gear Icon */}
      <div className="flex items-center gap-2.5 px-0.5 sm:gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-he-purple text-white shadow-[0_6px_16px_-8px_rgba(107,59,209,0.55)] sm:h-11 sm:w-11 sm:rounded-2xl">
          <GearIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
        </span>
        <div>
          <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold tracking-tight text-he-ink sm:text-2xl">
            Settings
          </h1>
          <p className="text-[11px] text-he-muted sm:text-sm">
            Manage your profile, preferences, and account security.
          </p>
        </div>
      </div>

      {/* Compact Mobile-Friendly Profile Card */}
      <div className="flex flex-col gap-3 rounded-2xl border border-he-border bg-gradient-to-br from-white via-he-surface-soft to-[#fff8dc]/60 p-3.5 shadow-[0_10px_28px_-22px_rgba(107,59,209,0.26)] sm:flex-row sm:items-center sm:gap-4 sm:rounded-[24px] sm:p-5 dark:from-he-surface dark:via-he-surface-soft dark:to-[#221c33]">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1 sm:gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#efe7ff] shadow-xs sm:h-16 sm:w-16 sm:border-[3px] dark:border-he-border dark:bg-[#2d2640]">
            <span className="text-base font-extrabold text-he-purple sm:text-2xl">
              {currentUser.name.charAt(0).toUpperCase()}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-lg">
              {currentUser.name}
            </h2>
            <p className="truncate text-[11px] text-he-muted sm:text-sm">{currentUser.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2">
              <TrustBadge level={level} trustScore={trustScore} nextLevelPoints={nextLevelPts} size="sm" />
              {myReputation?.badges?.map((b) => (
                <span key={b} className="inline-flex items-center gap-1 rounded-full border border-he-border bg-white px-2 py-0.5 text-[10px] font-bold text-he-soft dark:bg-he-surface">
                  🏅 {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-he-border bg-white/90 px-3 py-2 sm:w-52 sm:shrink-0 sm:rounded-2xl sm:px-4 sm:py-3 dark:bg-he-surface">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-he-soft sm:text-[11px]">Trust Points</span>
            <span className="text-sm font-extrabold text-he-purple sm:text-lg">{trustScore}</span>
          </div>
          <LevelProgressBar currentLevel={level} trustScore={trustScore} nextLevelPts={nextLevelPts} className="mt-1.5 sm:mt-2" />
          <p className="mt-1 text-[10px] text-he-muted sm:mt-1.5 sm:text-[11px]">
            {reviewCount > 0 ? (
              <RatingStars rating={averageRating} reviewCount={reviewCount} />
            ) : (
              <>Joined {joinedLabel}</>
            )}
          </p>
        </div>
      </div>

      {/* Mobile-Friendly 2-Tab Switcher (50/50 full width on mobile) */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="grid grid-cols-2 gap-1 rounded-full border border-he-border bg-he-surface-soft p-1 sm:inline-grid sm:w-auto sm:grid-cols-[auto_auto] sm:gap-1.5 sm:p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'personal'}
          onClick={() => setActiveSection('personal')}
          className={[
            'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all duration-200 sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm',
            activeSection === 'personal'
              ? 'bg-he-purple text-white shadow-sm'
              : 'text-he-muted hover:text-he-ink',
          ].join(' ')}
        >
          <UserIcon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate">Personal Info</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'other'}
          onClick={() => setActiveSection('other')}
          className={[
            'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all duration-200 sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm',
            activeSection === 'other'
              ? 'bg-he-purple text-white shadow-sm'
              : 'text-he-muted hover:text-he-ink',
          ].join(' ')}
        >
          <GearIcon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate">Other Settings</span>
        </button>
      </div>

      {/* ── A. Personal Information ── */}
      {activeSection === 'personal' ? (
        <div className="space-y-3 sm:space-y-4 md:space-y-5">
          <Surface className="p-3.5 sm:p-6">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <IconChip>
                <UserIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              </IconChip>
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-lg">
                  Personal Information
                </h2>
                <p className="mt-0.5 text-[11px] text-he-muted sm:text-sm">
                  Your name, email, country, and private WhatsApp contact.
                </p>
              </div>
            </div>

            {whatsappRequired ? (
              <div className="mt-4 rounded-2xl border border-he-purple/30 bg-he-surface-soft p-3.5 text-xs leading-relaxed text-he-purple">
                <p className="font-bold">WhatsApp number required</p>
                <p className="mt-0.5">
                  Add your WhatsApp number below to list or request items. Only Happiness Exchange admins can see it.
                </p>
              </div>
            ) : null}

            <form className="mt-5 divide-y divide-he-border" onSubmit={handleSubmit}>
              {/* Username */}
              <div className="pb-5 space-y-2.5">
                <TextField
                  id="profile-name"
                  name="name"
                  label="Username"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    if (nameError) setNameError(validateName(event.target.value))
                  }}
                  placeholder="Your username"
                  disabled={usernameLocked}
                />
                <p className="rounded-xl bg-he-surface-soft px-3 py-2 text-xs font-medium text-he-purple">
                  {helperMessage}
                </p>
                {nameError ? <p className="text-xs font-bold text-he-danger">{nameError}</p> : null}
                {profileMessage ? <p className="text-xs font-bold text-he-purple">{profileMessage}</p> : null}
                {profileError ? <p className="text-xs font-bold text-he-danger">{profileError}</p> : null}
                <Button
                  type="submit"
                  className="min-h-11 w-full sm:w-auto"
                  disabled={usernameLocked || profileUpdating || normalizedName === currentUser.name}
                >
                  {profileUpdating ? 'Saving...' : 'Save Name'}
                </Button>
              </div>

              {/* Email */}
              <div className="py-5 space-y-2">
                <span className="block text-[13px] font-bold text-he-ink">Email Address</span>
                <div className="flex min-h-11 cursor-not-allowed items-center break-all rounded-input border-[1.5px] border-he-border bg-he-surface-soft px-3.5 text-[15px] text-he-muted">
                  {currentUser.email}
                </div>
                <p className="text-xs text-he-muted">
                  Used for login, verification, and important account updates.
                </p>
              </div>

              {/* Country */}
              <div className="py-5 space-y-2.5">
                <CountrySelect
                  id="profile-country"
                  value={country}
                  onChange={setCountry}
                  disabled={countryUpdating}
                  label="Country"
                />
                <p className="text-xs leading-relaxed text-he-muted">
                  Request and swap forms show cities in this country.
                </p>
                {countryMessage ? <p className="text-xs font-bold text-he-purple">{countryMessage}</p> : null}
                {countryError ? <p className="text-xs font-bold text-he-danger">{countryError}</p> : null}
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-11 w-full sm:w-auto"
                  disabled={countryUpdating || !country || country === (currentUser.country || DEFAULT_COUNTRY)}
                  onClick={handleCountrySubmit}
                >
                  {countryUpdating ? 'Saving…' : 'Save Country'}
                </Button>
              </div>

              {/* WhatsApp */}
              <div className="pt-5 space-y-2.5">
                <label className="block text-[13px] font-bold text-he-ink" htmlFor="profile-whatsapp">
                  WhatsApp Number {userNeedsWhatsApp(currentUser) ? <span className="text-he-danger">*</span> : null}
                </label>
                <input
                  id="profile-whatsapp"
                  name="whatsapp_number"
                  type="tel"
                  value={whatsappNumber}
                  onChange={(event) => {
                    setWhatsappNumber(event.target.value)
                    if (whatsappInputError) setWhatsappInputError('')
                  }}
                  placeholder="+92 300 1234567"
                  autoComplete="tel"
                  required={userNeedsWhatsApp(currentUser)}
                  className="min-h-11 w-full rounded-input border-[1.5px] border-[#bdb6d3] bg-he-input px-3.5 text-[15px] text-he-ink outline-none transition focus:border-[#8c57f5] focus:ring-3 focus:ring-[#8c57f5]/15 dark:border-he-border"
                />
                <p className="text-xs leading-relaxed text-he-muted">
                  Private — visible only to Happiness Exchange admins to coordinate exchanges.
                </p>
                {whatsappInputError ? <p className="text-xs font-bold text-he-danger">{whatsappInputError}</p> : null}
                {whatsappMessage ? <p className="text-xs font-bold text-he-purple">{whatsappMessage}</p> : null}
                {whatsappError ? <p className="text-xs font-bold text-he-danger">{whatsappError}</p> : null}
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-11 w-full sm:w-auto"
                  disabled={whatsappUpdating || !whatsappNumber.trim() || whatsappNumber.trim() === (currentUser.whatsapp_number || '')}
                  onClick={handleWhatsAppSubmit}
                >
                  {whatsappUpdating ? 'Saving…' : 'Save WhatsApp Number'}
                </Button>
              </div>
            </form>
          </Surface>

          {/* Community Reputation */}
          <Surface className="p-3.5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-lg">
                  Community Reputation
                </h2>
                <p className="mt-0.5 text-[11px] text-he-muted sm:text-sm">
                  Trust signals from completed sharing and reviews.
                </p>
              </div>
              {loadingReputation ? <span className="text-[11px] font-bold text-he-muted">Refreshing…</span> : null}
            </div>

            {reputationError ? <p className="mt-2.5 text-xs font-bold text-he-danger">{reputationError}</p> : null}

            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-4 sm:gap-3">
              {[
                ['Level', level],
                ['Avg Rating', reviewCount > 0 ? averageRating.toFixed(1) : '—'],
                ['Reviews', reviewCount],
                ['Shared', completedSharedCount],
                ['Received', completedReceivedCount],
                ['Exchanges', completedExchangesCount],
                ['Listed', itemsSharedCount],
                ['Requested', requestedCount],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl border border-he-border bg-he-surface-soft/70 px-2.5 py-2 text-center sm:rounded-2xl sm:px-3 sm:py-3">
                  <p className="text-[10px] font-semibold text-he-soft sm:text-[11px]">{label}</p>
                  <p className="mt-0.5 text-sm font-extrabold text-he-ink sm:text-lg">{val}</p>
                </div>
              ))}
            </div>
          </Surface>

          {/* Latest Reviews */}
          <Surface className="p-3.5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-he-ink sm:text-lg">
                  Latest Reviews
                </h2>
                <p className="mt-0.5 text-xs text-he-muted sm:text-sm">
                  Kind words from completed exchanges.
                </p>
              </div>
              {loadingProfileReviews ? <span className="text-xs font-bold text-he-muted">Loading…</span> : null}
            </div>

            {profileReviewsError ? <p className="mt-3 text-xs font-bold text-he-danger">{profileReviewsError}</p> : null}

            {!loadingProfileReviews && !profileReviewsError && profileReviews.length === 0 ? (
              <div className="mt-4">
                <ReviewEmptyState
                  title="No reviews yet"
                  description="Complete a few exchanges and kind words from the community will show here."
                />
              </div>
            ) : null}

            <div className="mt-4 space-y-3">
              {profileReviews.slice(0, 6).map((review) => (
                <article key={review.id} className="rounded-2xl border border-he-border bg-he-surface-soft/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-he-ink">{review.reviewer_name}</p>
                      <p className="mt-0.5 truncate text-xs font-medium text-he-soft">{review.item_title}</p>
                    </div>
                    <p className="shrink-0 text-xs font-medium text-he-soft">{formatReviewDate(review.created_at)}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StarRatingDisplay rating={review.rating || 0} />
                    <span className="text-xs font-bold text-he-soft">{review.rating}/5</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-he-muted">{review.comment}</p>
                </article>
              ))}
            </div>
          </Surface>
        </div>
      ) : (
        /* ── B. Other Settings ── */
        <div className="space-y-3 sm:space-y-4 md:space-y-5">
          {/* Preferences & Notifications */}
          <Surface className="divide-y divide-he-border p-3.5 sm:p-6">
            <div className="flex items-start justify-between gap-2.5 pb-3.5 sm:pb-5">
              <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                <IconChip tone="yellow">
                  <BellIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </IconChip>
                <div className="min-w-0">
                  <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                    Email Notifications
                  </h2>
                  <p className="mt-0.5 text-[11px] text-he-muted sm:text-sm">
                    Get alerted on new requests and updates.
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-he-surface-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-he-purple sm:px-3 sm:py-1">
                Soon
              </span>
            </div>

            <div className="pt-3.5 sm:pt-5">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <IconChip>
                  <MapPinIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </IconChip>
                <div className="min-w-0 flex-1">
                  <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                    Default Browse Location
                  </h2>
                  <p className="mt-0.5 text-[11px] text-he-muted sm:text-sm">
                    Used when filtering listings on Browse.
                  </p>
                </div>
              </div>
              <div className="mt-3 sm:mt-4">
                <LocationSelector
                  country={locationPrefs.country}
                  city={locationPrefs.city}
                  area={locationPrefs.area}
                  latitude={locationPrefs.latitude}
                  longitude={locationPrefs.longitude}
                  locationSource={locationPrefs.locationSource}
                  showArea={false}
                  onChange={(values) => {
                    const next = {
                      country: values.country,
                      city: values.city,
                      area: values.area || '',
                      latitude: values.latitude ?? null,
                      longitude: values.longitude ?? null,
                      locationSource: values.locationSource || 'manual',
                    }
                    writeLocationPreferences(next)
                    setLocationPrefs(next)
                    onLocationPrefsUpdated?.(next)
                  }}
                />
              </div>
            </div>
          </Surface>

          {/* Privacy */}
          <Surface className="p-3.5 sm:p-6">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <IconChip>
                <ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              </IconChip>
              <div className="min-w-0 flex-1">
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                  Privacy
                </h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-he-muted sm:text-sm">
                  Your personal information is never sold or publicly shared. Your WhatsApp number and home address remain private.
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row">
                  <Button as="link" to="/privacy" variant="secondary" className="min-h-9 w-full text-xs sm:min-h-11 sm:w-auto sm:text-sm">
                    Privacy Policy
                  </Button>
                  <Button as="link" to="/terms" variant="ghost" className="min-h-9 w-full text-xs sm:min-h-11 sm:w-auto sm:text-sm">
                    Terms &amp; Conditions
                  </Button>
                </div>
              </div>
            </div>
          </Surface>

          {/* Password & Security */}
          <Surface className="p-3.5 sm:p-6">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <IconChip>
                <LockIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              </IconChip>
              <div className="min-w-0 flex-1">
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-he-ink sm:text-base">
                  Password &amp; Security
                </h2>
                <p className="mt-0.5 text-[11px] text-he-muted sm:text-sm">
                  Manage your password, active session, and account details.
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-3">
              <div className="rounded-xl border border-dashed border-he-border bg-he-surface-soft/50 p-2.5 sm:rounded-2xl sm:p-3">
                <p className="text-[10px] font-semibold text-he-soft sm:text-[11px]">Account Type</p>
                <p className="mt-0.5 text-xs font-bold uppercase text-he-ink sm:text-sm">{currentUser.account_type}</p>
              </div>
              <div className="rounded-xl border border-dashed border-he-border bg-he-surface-soft/50 p-2.5 sm:rounded-2xl sm:p-3">
                <p className="text-[10px] font-semibold text-he-soft sm:text-[11px]">Member Since</p>
                <p className="mt-0.5 text-xs font-bold text-he-ink sm:text-sm">{joinedLabel}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:gap-2.5">
              <Button as="link" to="/forgot-password" variant="secondary" className="min-h-9 w-full text-xs sm:min-h-11 sm:w-auto sm:text-sm">
                Reset Password
              </Button>
              <Button type="button" onClick={onLogout} variant="secondary" className="min-h-9 w-full text-xs sm:min-h-11 sm:w-auto sm:text-sm">
                Sign Out
              </Button>
            </div>

            {/* Discreet collapsible Account Management section for Delete Account */}
            <div className="mt-5 border-t border-he-border pt-3">
              <button
                type="button"
                aria-expanded={accountMgmtOpen}
                onClick={() => {
                  setAccountMgmtOpen((open) => !open)
                  if (accountMgmtOpen) setConfirmDelete(false)
                }}
                className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 py-2 text-left text-xs font-semibold text-he-muted transition hover:bg-he-surface-soft hover:text-he-ink"
              >
                <span>Account Management</span>
                <svg
                  className={`h-4 w-4 transition-transform duration-200 ${accountMgmtOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" />
                </svg>
              </button>

              {accountMgmtOpen ? (
                <div className="mt-2 rounded-2xl border border-he-border bg-he-surface-soft/50 p-4">
                  <p className="text-sm font-bold text-he-ink">Delete Account</p>
                  <p className="mt-1 text-xs leading-relaxed text-he-muted">
                    Permanently removes your account, listings, requests, messages, and reviews. This cannot be undone.
                  </p>

                  {!confirmDelete ? (
                    <div className="mt-3">
                      <button
                        type="button"
                        disabled={accountDeleting}
                        onClick={() => setConfirmDelete(true)}
                        className="min-h-10 w-full rounded-full border border-he-danger/40 px-4 py-2 text-xs font-bold text-he-danger transition hover:bg-he-danger/10 disabled:opacity-60 sm:w-auto"
                      >
                        Request Account Deletion
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-3 rounded-xl border border-he-danger/30 bg-[#fff5f5] p-3.5 dark:bg-rose-950/30">
                      <p className="text-xs font-medium leading-relaxed text-[#9b2c2c] dark:text-rose-200">
                        Are you sure? This permanently deletes your account, listings, requests, messages, and reviews. This cannot be undone.
                      </p>
                      {accountDeleteError ? (
                        <p className="text-xs font-bold text-he-danger">{accountDeleteError}</p>
                      ) : null}
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                          type="button"
                          variant="danger"
                          disabled={accountDeleting}
                          onClick={async () => {
                            const ok = await onDeleteAccount?.()
                            if (ok) setConfirmDelete(false)
                          }}
                          className="min-h-11 flex-1 text-xs"
                        >
                          {accountDeleting ? 'Deleting...' : 'Yes, delete my account'}
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={accountDeleting}
                          onClick={() => setConfirmDelete(false)}
                          className="min-h-11 flex-1 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </Surface>
        </div>
      )}
    </div>
  )
}
