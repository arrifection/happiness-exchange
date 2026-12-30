import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { AuthShell } from '../components/AuthShell.jsx'
import AppBootSkeleton from '../components/AppBootSkeleton.jsx'
import LocalDemoSignIn from '../components/LocalDemoSignIn.jsx'
import PasswordField from '../components/PasswordField.jsx'

function formatApiError(errorData, fallbackMessage) {
  return typeof errorData?.detail === 'string' ? errorData.detail : fallbackMessage
}

export default function LoginPage({ apiBase, onSuccess, currentUser, loadingUser, token }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (loadingUser || (token && !currentUser)) {
    return <AppBootSkeleton />
  }

  // Locally the page stays reachable while signed in, so the dev shortcuts can
  // switch between test accounts without logging out first.
  if (currentUser && !import.meta.env.DEV) {
    return <Navigate to="/" replace />
  }

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function completeLogin(email, password, nextPath = '/browse') {
    const response = await fetch(`${apiBase}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(formatApiError(data, 'Login failed.'))
    }

    onSuccess(data)
    if (import.meta.env.DEV) {
      navigate(nextPath, { replace: true })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await completeLogin(formData.email, formData.password)
    } catch (submitError) {
      setError(
        submitError.message === 'Failed to fetch'
          ? `Cannot reach ${apiBase}. Stay on http://localhost:5173 — not the live website.`
          : submitError.message,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Community First"
      title="Welcome Back"
      description="Sign in to continue your journey of giving and receiving."
      formEyebrow="Secure Access"
      formTitle="Log in to your account"
      formDescription="Enter your credentials below to access your dashboard."
      footer={(
        <p className="m-0">
          New to the community?{' '}
          <Link className="he-auth-link ml-1" to="/signup">
            Create an account
          </Link>
        </p>
      )}
    >
      {import.meta.env.DEV ? (
        <LocalDemoSignIn apiBase={apiBase} currentUser={currentUser} onSuccess={onSuccess} />
      ) : null}

      <p className="he-auth-alt-note">
        New here?{' '}
        <Link to="/signup" className="he-auth-link">
          Create an account
        </Link>
      </p>

      <form className="he-auth-form" onSubmit={handleSubmit}>
        <div className="he-auth-field">
          <label className="he-auth-label" htmlFor="login-email">
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@email.com"
            autoComplete="email"
            required
            className="he-auth-input"
          />
        </div>

        <div className="he-auth-field">
          <div className="he-auth-row">
            <label className="he-auth-label" htmlFor="login-password">
              Password
            </label>
            <Link to="/forgot-password" className="he-auth-subtle-link">
              Forgot password?
            </Link>
          </div>
          <PasswordField
            id="login-password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            className="he-auth-input"
          />
        </div>

        <button type="submit" disabled={submitting} className="he-auth-submit">
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>

        {error ? <div className="he-auth-error" role="alert">{error}</div> : null}
      </form>
    </AuthShell>
  )
}
