import { useEffect, useState } from 'react'
import { APP_CONFIG } from '../config'
import {
  completePasswordlessEmailLink,
  getStoredEmailForLink,
  isEmulatorMode,
  isIncomingEmailLink,
  requestPasswordlessEmailLink,
  signInAsEmulatorDemoNeighbor,
  signInWithGoogle,
} from '../lib/firebase'

const DEMO_NEIGHBORS = [
  { email: 'maya@demo.porchlight', label: 'Maya (South Mountain View)' },
  { email: 'sam@demo.porchlight', label: 'Sam (North Sunnyvale)' },
  { email: 'priya@demo.porchlight', label: 'Priya (Central Mountain View)' },
]

export function AuthGate() {
  const [email, setEmail] = useState('')
  const [emailLinkSent, setEmailLinkSent] = useState(false)
  const [needsEmailConfirm, setNeedsEmailConfirm] = useState(
    () => isIncomingEmailLink() && !getStoredEmailForLink(),
  )
  const [busy, setBusy] = useState(
    () => isIncomingEmailLink() && Boolean(getStoredEmailForLink()),
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isIncomingEmailLink()) return
    const saved = getStoredEmailForLink()
    if (!saved) return
    completePasswordlessEmailLink(saved)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Sign-in failed.')
        setNeedsEmailConfirm(true)
      })
      .finally(() => setBusy(false))
  }, [])

  async function handleGoogle() {
    setError(null)
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setError(null)
    setBusy(true)
    try {
      if (needsEmailConfirm) {
        await completePasswordlessEmailLink(email)
      } else {
        await requestPasswordlessEmailLink(email)
        setEmailLinkSent(true)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send sign-in link.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDemoNeighbor(demoEmail: string) {
    setError(null)
    setBusy(true)
    try {
      await signInAsEmulatorDemoNeighbor(demoEmail)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-5">
      <div className="craft-card rounded-3xl w-full max-w-md p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <img src="/porchlight-icon.svg" alt="" className="w-8 h-8 rounded-lg" />
            <h1 className="font-display text-2xl font-semibold text-walnut">
              {APP_CONFIG.name}
            </h1>
          </div>
          <p className="text-sm text-walnut-muted">{APP_CONFIG.tagline}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-terracotta-soft border border-terracotta/30 px-4 py-3 text-sm text-terracotta-dark"
          >
            {error}
          </div>
        )}

        <button
          id="btn-google-signin"
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-4 py-3 text-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          Sign in with Google
        </button>

        {emailLinkSent ? (
          <div className="rounded-2xl bg-sage-soft/70 border border-sage/20 p-4 space-y-2">
            <p className="text-sm text-walnut">
              Check your email at <strong>{email}</strong> and click the link inside.
            </p>
            <button
              type="button"
              onClick={() => setEmailLinkSent(false)}
              className="text-xs font-medium text-sage underline underline-offset-2 cursor-pointer"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-2.5 pt-2 border-t border-border-warm">
            <label htmlFor="input-email-link" className="block text-sm font-medium text-walnut">
              {needsEmailConfirm ? 'Confirm your email address' : 'No Google? Get a sign-in link by email'}
            </label>
            <input
              id="input-email-link"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-border-warm bg-linen/60 px-3.5 py-2.5 text-sm text-walnut focus:outline-none focus:border-sage focus:bg-paper"
            />
            <button
              id="btn-send-email-link"
              type="submit"
              disabled={busy}
              className="w-full rounded-xl border border-walnut/20 bg-linen hover:bg-linen-deep text-walnut font-medium px-4 py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {needsEmailConfirm ? 'Finish signing in' : 'Email me a link'}
            </button>
          </form>
        )}

        {isEmulatorMode && (
          <div className="pt-4 border-t border-border-warm space-y-2">
            <div className="text-xs font-medium text-walnut-muted">
              Local test users
            </div>
            <div className="grid grid-cols-1 gap-2">
              {DEMO_NEIGHBORS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  disabled={busy}
                  onClick={() => handleDemoNeighbor(demo.email)}
                  className="text-left rounded-xl border border-border-warm hover:border-sage/50 bg-linen/70 hover:bg-sage-soft/50 px-3.5 py-2 text-xs font-medium text-walnut transition-colors cursor-pointer"
                >
                  Sign in as {demo.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
