import { onAuthStateChanged, type User } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { auth, db } from '../lib/firebase'
import type { ContactMethod, UserProfile } from '../types'

export interface AuthProfileState {
  authUser: User | null
  authReady: boolean
  profile: UserProfile | null
  profileReady: boolean
  blockedUids: string[]
}

const VALID_METHODS: ContactMethod[] = ['email', 'sms', 'google_chat', 'messenger']

export function useAuthAndProfile(): AuthProfileState {
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileReady, setProfileReady] = useState(false)
  const [blockedUids, setBlockedUids] = useState<string[]>([])

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setAuthUser(user)
      setAuthReady(true)
      if (!user) {
        setProfile(null)
        setProfileReady(true)
        setBlockedUids([])
      } else {
        setProfileReady(false)
      }
    })
  }, [])

  useEffect(() => {
    if (!authUser) return

    const unsubProfile = onSnapshot(
      doc(db, 'users', authUser.uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data()
          const method = VALID_METHODS.includes(data.contactMethod)
            ? (data.contactMethod as ContactMethod)
            : 'email'
          const contactValue = String(data.contactValue ?? '')
          if (contactValue.trim()) {
            setProfile({
              uid: authUser.uid,
              displayName: String(data.displayName ?? ''),
              avatarSeed: String(data.avatarSeed ?? authUser.uid),
              cell8: String(data.cell8 ?? ''),
              cell6: String(data.cell6 ?? ''),
              contactMethod: method,
              contactValue,
              createdAt: data.createdAt ?? null,
              updatedAt: data.updatedAt ?? null,
            })
          } else {
            setProfile(null)
          }
        } else {
          setProfile(null)
        }
        setProfileReady(true)
      },
      () => {
        setProfileReady(true)
      },
    )

    const unsubSettings = onSnapshot(
      doc(db, 'users', authUser.uid, 'private', 'settings'),
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data().blockedUids
          setBlockedUids(Array.isArray(raw) ? raw.map(String) : [])
        } else {
          setBlockedUids([])
        }
      },
    )

    return () => {
      unsubProfile()
      unsubSettings()
    }
  }, [authUser])

  return { authUser, authReady, profile, profileReady, blockedUids }
}
