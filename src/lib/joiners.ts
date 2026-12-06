import type { Timestamp } from 'firebase/firestore'
import type { ContactMethod, PostJoiner } from '../types'

const VALID_CONTACT_METHODS = new Set<ContactMethod>([
  'email',
  'sms',
  'google_chat',
  'messenger',
])

function toContactMethod(raw: unknown): ContactMethod {
  if (typeof raw === 'string' && VALID_CONTACT_METHODS.has(raw as ContactMethod)) {
    return raw as ContactMethod
  }
  return 'email'
}

function getTimestampMillis(ts: Timestamp | null | undefined): number {
  if (ts && typeof ts.toMillis === 'function') {
    return ts.toMillis()
  }
  return Number.MAX_SAFE_INTEGER
}

export function parseJoiners(raw: unknown): PostJoiner[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return []
  }

  const joiners: PostJoiner[] = []
  for (const [uid, value] of Object.entries(raw)) {
    if (!uid || !value || typeof value !== 'object' || Array.isArray(value)) {
      continue
    }
    const entry = value as Record<string, unknown>
    const rawName = typeof entry.name === 'string' ? entry.name.trim() : ''
    const rawJoinedAt = entry.joinedAt
    const joinedAt =
      rawJoinedAt &&
      typeof rawJoinedAt === 'object' &&
      typeof (rawJoinedAt as Timestamp).toMillis === 'function'
        ? (rawJoinedAt as Timestamp)
        : null

    joiners.push({
      uid,
      name: rawName || 'Neighbor',
      avatarSeed:
        typeof entry.avatarSeed === 'string' && entry.avatarSeed.trim()
          ? entry.avatarSeed
          : uid,
      contactMethod: toContactMethod(entry.contactMethod),
      contactValue:
        typeof entry.contactValue === 'string' ? entry.contactValue : '',
      joinedAt,
    })
  }

  joiners.sort((a, b) => {
    const timeDiff = getTimestampMillis(a.joinedAt) - getTimestampMillis(b.joinedAt)
    if (timeDiff !== 0) return timeDiff
    return a.uid.localeCompare(b.uid)
  })

  return joiners
}

export function formatJoinerNames(
  joiners: readonly PostJoiner[],
  currentUid: string,
): string {
  return joiners
    .map((j) => (j.uid === currentUid ? `${j.name} (You)` : j.name))
    .join(', ')
}
