import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

import BrandMarkSvg from '../BrandMarkSvg.jsx'
import {
  EnvelopeIcon,
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from './MarketingIcons.jsx'

import './marketing.css'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/our-story', label: 'Our Story' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/community', label: 'Community' },
  { to: '/volunteer', label: 'Volunteer' },
]

export default function MarketingLayout({ currentUser, children }) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  const isEmbedded = Boolean(currentUser)

  return (
    <div className={`he-mkt${isEmbedded ? ' he-mkt--embedded' : ''}`}>
      {!isEmbedded ? (
        <header className="nav">
          <div className="wrap">
            <Link className="brand" to="/">
              <BrandMarkSvg width={38} title="Happy Exchange" />
              <span>Happy Exchange</span>
            </Link>

            <button
              type="button"
              className="menu"
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="he-mkt-nav-links"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="menu-text">Menu</span>
              {menuOpen ? (
                <svg className="menu-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg className="menu-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>

            <nav id="he-mkt-nav-links" className={menuOpen ? 'open' : ''}>
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={Boolean(link.end)}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="nav-menu-auth">
                <Link className="login" to="/login" onClick={() => setMenuOpen(false)}>
                  Log in
                </Link>
                <Link className="signup" to="/signup" onClick={() => setMenuOpen(false)}>
                  Sign up
                </Link>
              </div>
            </nav>

            <div className="auth">
              <Link className="login" to="/login">
                <span className="auth-label-desktop">Log in</span>
                <span className="auth-label-mobile">Sign in</span>
              </Link>
              <Link className="signup" to="/signup">
                Sign up
              </Link>
            </div>
          </div>
        </header>
      ) : null}

      <main className="he-mkt-main">{children}</main>

      <footer className="foot">
        <div className="wrap cols">
          <div>
            <Link className="brand" to="/">
              <BrandMarkSvg width={38} title="Happy Exchange" />
              <span>Happy Exchange</span>
            </Link>
            <p>A little from you can mean a lot to someone.</p>
          </div>

          <div>
            <h4>Explore</h4>
            <Link to="/our-story">Our Story</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/community">Our Community</Link>
            <Link to="/volunteer">Volunteer</Link>
          </div>

          <div>
            <h4>Contact Us</h4>
            <div className="social">
              <a
                href="https://www.instagram.com/happyxchange"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.facebook.com/happyxchange"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
              >
                <FacebookIcon />
              </a>
              <a
                href="https://www.tiktok.com/@happyxchange"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                title="TikTok"
              >
                <TikTokIcon />
              </a>
              <a
                href="https://wa.me/923064227567"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
              >
                <WhatsAppIcon />
              </a>
              <a
                href="mailto:info@happyexchange.net"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email"
                title="Email"
              >
                <EnvelopeIcon />
              </a>
            </div>
          </div>

          <div>
            <h4>More</h4>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/people">Team Credits</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
