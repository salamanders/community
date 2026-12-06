import { useState } from 'react'
import { APP_CONFIG } from '../config'
import { generateRandomAvatarSeed } from '../lib/avatar'
import { CONTACT_METHODS, getContactMeta } from '../lib/contactMethods'
import { saveUserProfile } from '../lib/firestoreApi'
import { encodeCell8, isValidCell8 } from '../lib/plusCodes'
import type { ContactMethod, UserProfile } from '../types'
import { BotanicalAvatar } from './BotanicalAvatar'
import { PlusCodeMapPicker } from './PlusCodeMapPicker'

interface OnboardingModalProps {
  uid: string
  existingProfile: UserProfile | null
  suggestedCell8?: string | null
  suggestedName?: string
  suggestedEmail?: string
  onClose?: () => void
}

export function OnboardingModal({
  uid,
  existingProfile,
  suggestedCell8,
  suggestedName = '',
  suggestedEmail = '',
  onClose,
}: OnboardingModalProps) {
  const defaultCell8 =
    (existingProfile?.cell8 && isValidCell8(existingProfile.cell8) && existingProfile.cell8) ||
    (suggestedCell8 && isValidCell8(suggestedCell8) && suggestedCell8) ||
    encodeCell8(APP_CONFIG.defaultCenter.lat, APP_CONFIG.defaultCenter.lng)

  const [displayName, setDisplayName] = useState(
    existingProfile?.displayName || suggestedName.split(' ')[0] || '',
  )
  const [avatarSeed, setAvatarSeed] = useState(
    existingProfile?.avatarSeed || generateRandomAvatarSeed(),
  )
  const [contactMethod, setContactMethod] = useState<ContactMethod>(
    existingProfile?.contactMethod ?? 'email',
  )
  const [contactValue, setContactValue] = useState(
    existingProfile?.contactValue || suggestedEmail || '',
  )
  const [cell8, setCell8] = useState(defaultCell8)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isFirstTime = !existingProfile
  const methodMeta = getContactMeta(contactMethod)

  function handleSelectMethod(next: ContactMethod) {
    setContactMethod(next)
    if ((next === 'email' || next === 'google_chat') && !contactValue.includes('@') && suggestedEmail) {
      setContactValue(suggestedEmail)
    } else if ((next === 'sms' || next === 'messenger') && contactValue === suggestedEmail) {
      setContactValue('')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!displayName.trim()) {
      setError('Enter a name.')
      return
    }
    if (contactValue.trim().length < 2) {
      setError(`Enter your ${methodMeta.inputLabel.toLowerCase()}.`)
      return
    }
    if (!isValidCell8(cell8)) {
      setError('Click your neighborhood on the map.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await saveUserProfile(
        uid,
        {
          displayName: displayName.trim(),
          avatarSeed,
          cell8,
          contactMethod,
          contactValue,
        },
        isFirstTime,
      )
      onClose?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-walnut/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="craft-card rounded-3xl w-full max-w-2xl p-6 sm:p-8 my-auto space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-walnut">
            {isFirstTime ? `Welcome to ${APP_CONFIG.name}` : 'Change my name, area, or contact'}
          </h2>
          {onClose && !isFirstTime && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
            >
              Close
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name & picture */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <BotanicalAvatar seed={avatarSeed} name={displayName || 'You'} size="lg" />
              <button
                type="button"
                onClick={() => setAvatarSeed(generateRandomAvatarSeed())}
                className="rounded-xl border border-border-warm bg-paper hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
              >
                Try another picture
              </button>
            </div>
            <div className="flex-1 space-y-1">
              <label htmlFor="input-display-name" className="block text-sm font-medium text-walnut">
                What should neighbors call you?
              </label>
              <input
                id="input-display-name"
                type="text"
                required
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="First name or nickname"
                className="w-full rounded-xl border border-border-warm bg-paper px-3.5 py-2 text-sm text-walnut focus:outline-none focus:border-sage"
              />
            </div>
          </div>

          {/* Contact method */}
          <div className="space-y-2.5 rounded-2xl bg-linen/70 border border-border-warm p-4">
            <span className="block text-sm font-medium text-walnut">
              How should neighbors reach you?
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CONTACT_METHODS.map((m) => {
                const active = contactMethod === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMethod(m.id)}
                    className={`rounded-xl py-2 px-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-sage text-paper border-sage'
                        : 'bg-paper text-walnut border-border-warm hover:bg-linen-deep'
                    }`}
                  >
                    {m.label}
                  </button>
                )
              })}
            </div>
            <div className="space-y-1">
              <label htmlFor="input-contact-value" className="block text-xs font-medium text-walnut-muted">
                {methodMeta.inputLabel}
              </label>
              <input
                id="input-contact-value"
                type={methodMeta.inputType}
                required
                maxLength={120}
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder={methodMeta.placeholder}
                className="w-full rounded-xl border border-border-warm bg-paper px-3.5 py-2 text-sm text-walnut focus:outline-none focus:border-sage"
              />
            </div>
          </div>

          {/* Map area */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-walnut">
                Where do you live? (approximate area only)
              </span>
              <span className="text-xs text-walnut-muted">
                We never save your street address.
              </span>
            </div>
            <PlusCodeMapPicker value={cell8} onChange={setCell8} />
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-terracotta-soft px-4 py-2.5 text-sm text-terracotta-dark">
              {error}
            </div>
          )}

          <button
            id="btn-save-neighborhood"
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving…' : isFirstTime ? 'Start' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  )
}
