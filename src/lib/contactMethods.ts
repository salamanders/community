import { APP_CONFIG } from '../config'
import type { ContactMethod } from '../types'

export interface ContactMethodMeta {
  id: ContactMethod
  label: string
  inputLabel: string
  placeholder: string
  inputType: 'email' | 'tel' | 'text'
  actionLabel: string
  helper: string
}

export const CONTACT_METHODS: readonly ContactMethodMeta[] = [
  {
    id: 'email',
    label: 'Email',
    inputLabel: 'Email address',
    placeholder: 'you@example.com',
    inputType: 'email',
    actionLabel: 'Send email',
    helper: 'Opens your email app.',
  },
  {
    id: 'sms',
    label: 'Text message',
    inputLabel: 'Mobile phone number',
    placeholder: '(555) 123-4567',
    inputType: 'tel',
    actionLabel: 'Send text message',
    helper: 'Opens your phone text app.',
  },
  {
    id: 'google_chat',
    label: 'Google Chat',
    inputLabel: 'Google email address',
    placeholder: 'you@gmail.com',
    inputType: 'email',
    actionLabel: 'Open Google Chat',
    helper: 'Copy their Google email, then start a chat in Google Chat.',
  },
  {
    id: 'messenger',
    label: 'Facebook Messenger',
    inputLabel: 'Facebook username',
    placeholder: 'maya.smith',
    inputType: 'text',
    actionLabel: 'Open Facebook Messenger',
    helper: 'Opens Facebook Messenger directly to this neighbor.',
  },
] as const

export function getContactMeta(method: ContactMethod): ContactMethodMeta {
  return CONTACT_METHODS.find((m) => m.id === method) ?? CONTACT_METHODS[0]
}

export function normalizeContactValue(method: ContactMethod, raw: string): string {
  const trimmed = raw.trim()
  if (method === 'messenger') {
    return trimmed
      .replace(/^https?:\/\/(www\.)?(m\.me|facebook\.com)\//i, '')
      .replace(/^@/, '')
      .replace(/\/.*$/, '')
  }
  return trimmed
}

export function buildContactHref(
  method: ContactMethod,
  value: string,
  subjectTitle: string,
): string {
  const clean = normalizeContactValue(method, value)
  switch (method) {
    case 'email':
      return `mailto:${encodeURIComponent(clean)}?subject=${encodeURIComponent(`${APP_CONFIG.name}: ${subjectTitle}`)}`
    case 'sms': {
      const digits = clean.replace(/[^\d+]/g, '')
      const body = encodeURIComponent(`Hi! Reaching out from ${APP_CONFIG.name} about: ${subjectTitle}`)
      return `sms:${digits}?&body=${body}`
    }
    case 'google_chat':
      return 'https://chat.google.com/'
    case 'messenger':
      return `https://m.me/${encodeURIComponent(clean)}`
  }
}
