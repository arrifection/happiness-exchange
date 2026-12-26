import { useNavigate } from 'react-router-dom'

import BrandLogo from './BrandLogo.jsx'

import './AuthShell.css'

export function AuthShell({
  eyebrow,
  formTitle,
  formDescription,
  footer,
  backTo,
  backLabel = 'Back',
  children,
}) {
  const navigate = useNavigate()

  function handleBack() {
    if (backTo) {
      navigate(backTo)
      return
    }
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1)
      return
    }
    navigate('/')
  }

  return (
    <div className="he-auth-shell">
      <div className="he-auth-shell-inner">
        <div className="he-auth-shell-topbar">
          <button
            type="button"
            onClick={handleBack}
            className="he-auth-shell-back"
            aria-label={backLabel}
          >
            <svg
              className="he-auth-shell-back-icon"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
            <span>{backLabel}</span>
          </button>
        </div>

        <div className="he-auth-shell-brand">
          <BrandLogo size="md" showText={true} />
          <p className="he-auth-shell-eyebrow">{eyebrow}</p>
        </div>

        <section className="he-auth-shell-card">
          <header className="he-auth-shell-header">
            <h2 className="he-auth-shell-title">{formTitle}</h2>
            <p className="he-auth-shell-desc">{formDescription}</p>
          </header>

          <div>{children}</div>

          <footer className="he-auth-shell-footer">{footer}</footer>
        </section>
      </div>
    </div>
  )
}
