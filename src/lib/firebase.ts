import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  isSignInWithEmailLink,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore'

const env = import.meta.env

const hasRealConfig =
  Boolean(env.VITE_FIREBASE_API_KEY) &&
  env.VITE_FIREBASE_API_KEY !== 'demo-api-key' &&
  Boolean(env.VITE_FIREBASE_PROJECT_ID) &&
  !String(env.VITE_FIREBASE_PROJECT_ID).startsWith('demo-')

export const isEmulatorMode =
  env.VITE_USE_EMULATORS === 'true' || (!hasRealConfig && env.DEV)

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'demo-good-together.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'demo-good-together',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'demo-good-together.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: env.VITE_FIREBASE_APP_ID || '1:000000000000:web:demo',
}

const firebaseApp = initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const db = initializeFirestore(
  firebaseApp,
  isEmulatorMode
    ? { experimentalForceLongPolling: true }
    : { experimentalAutoDetectLongPolling: true },
)

let emulatorsConnected = false
if (isEmulatorMode && !emulatorsConnected) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
  emulatorsConnected = true
}

const EMAIL_LINK_STORAGE_KEY = 'good_together_email_for_signin'

export async function signInWithGoogle(): Promise<void> {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  await signInWithPopup(auth, provider)
}

export async function requestPasswordlessEmailLink(email: string): Promise<void> {
  const trimmed = email.trim()
  const actionCodeSettings = {
    url: `${window.location.origin}${window.location.pathname}${window.location.search}`,
    handleCodeInApp: true,
  }
  await sendSignInLinkToEmail(auth, trimmed, actionCodeSettings)
  window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, trimmed)
}

export function isIncomingEmailLink(): boolean {
  return isSignInWithEmailLink(auth, window.location.href)
}

export function getStoredEmailForLink(): string | null {
  return window.localStorage.getItem(EMAIL_LINK_STORAGE_KEY)
}

export async function completePasswordlessEmailLink(emailOverride?: string): Promise<void> {
  const email = (emailOverride ?? getStoredEmailForLink() ?? '').trim()
  if (!email) {
    throw new Error('Please confirm the email address you used to request the link.')
  }
  await signInWithEmailLink(auth, email, window.location.href)
  window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY)
  // Clean Firebase oobCode parameters from URL
  const url = new URL(window.location.href)
  url.searchParams.delete('apiKey')
  url.searchParams.delete('oobCode')
  url.searchParams.delete('mode')
  url.searchParams.delete('lang')
  window.history.replaceState({}, document.title, url.pathname + url.search)
}

/**
 * Local emulator-only helper so you can test switching between seeded neighbors
 * (e.g. Maya in South Mountain View and Sam in North Sunnyvale) with 1 click.
 * Never exposed in production builds.
 */
export async function signInAsEmulatorDemoNeighbor(email: string): Promise<void> {
  if (!isEmulatorMode) {
    throw new Error('Demo neighbor sign-in is only available in local emulator mode.')
  }
  const demoSecret = 'emulator-only-local-dev'
  try {
    await signInWithEmailAndPassword(auth, email, demoSecret)
  } catch {
    await createUserWithEmailAndPassword(auth, email, demoSecret)
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth)
}
