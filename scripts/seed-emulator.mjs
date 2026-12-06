/**
 * Seeds local Firebase Auth and Firestore emulators with sample neighbors
 * across the South Mountain View / North Sunnyvale border.
 *
 * Run while emulators are active:
 *   npm run seed
 */
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import {
  connectFirestoreEmulator,
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'

const app = initializeApp({
  apiKey: 'demo-api-key',
  authDomain: 'demo-good-together.firebaseapp.com',
  projectId: 'demo-good-together',
})

const auth = getAuth(app)
const db = getFirestore(app)
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
connectFirestoreEmulator(db, '127.0.0.1', 8080)

const DEMO_SECRET = 'emulator-only-local-dev'

const USERS = [
  {
    email: 'maya@demo.goodtogether',
    displayName: 'Maya',
    avatarSeed: 'sage-1042',
    contactMethod: 'email',
    contactValue: 'maya@demo.goodtogether',
    cell8: '849V9WPV',
    cell6: '849V9W',
    posts: [
      {
        id: 'seed-lemons',
        type: 'give',
        title: 'Bag of Meyer lemons',
        description: 'Picked this morning. About 15 lemons ready on the porch today or tomorrow.',
        tags: ['garden-produce'],
      },
      {
        id: 'seed-drill',
        type: 'lend',
        title: '18V cordless drill + bit set',
        description: 'Charged battery, wood and masonry bits included. Borrow up to a week.',
        tags: ['power-tools'],
      },
    ],
  },
  {
    email: 'sam@demo.goodtogether',
    displayName: 'Sam',
    avatarSeed: 'cedar-2084',
    contactMethod: 'sms',
    contactValue: '(650) 555-0142',
    cell8: '849V9WPW',
    cell6: '849V9W',
    posts: [
      {
        id: 'seed-garden-tools',
        type: 'lend',
        title: 'Garden pruning shears and rake',
        description: 'Clean bypass pruners and leaf rake available for weekend yard work.',
        tags: ['garden-tools'],
      },
      {
        id: 'seed-malware-help',
        type: 'ask',
        title: 'Need help removing malware from my laptop',
        description: 'Seeing strange popups when opening my browser. Happy to bring my laptop over.',
        tags: ['malware-removal'],
      },
    ],
  },
  {
    email: 'priya@demo.goodtogether',
    displayName: 'Priya',
    avatarSeed: 'marigold-3310',
    contactMethod: 'google_chat',
    contactValue: 'priya@demo.goodtogether',
    cell8: '849VCWC8',
    cell6: '849VCW',
    posts: [
      {
        id: 'seed-crochet-tutorial',
        type: 'offer',
        title: 'Crochet tutorial for beginners',
        description: 'Happy to teach basic stitches and yarn choices Sunday afternoon.',
        tags: ['crochet-knitting', 'tutorials-classes'],
      },
      {
        id: 'seed-sourdough',
        type: 'give',
        title: 'Active sourdough starter jars',
        description: 'Fed daily. Bring a small jar or take one of mine on weekday evenings.',
        tags: ['sourdough-baking'],
      },
    ],
  },
]

async function ensureUser(email) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, DEMO_SECRET)
    return cred.user.uid
  } catch {
    const cred = await createUserWithEmailAndPassword(auth, email, DEMO_SECRET)
    return cred.user.uid
  }
}

for (const user of USERS) {
  const uid = await ensureUser(user.email)
  await setDoc(
    doc(db, 'users', uid),
    {
      displayName: user.displayName,
      avatarSeed: user.avatarSeed,
      contactMethod: user.contactMethod,
      contactValue: user.contactValue,
      cell8: user.cell8,
      cell6: user.cell6,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )

  for (const post of user.posts) {
    await setDoc(doc(db, 'posts', post.id), {
      authorId: uid,
      authorName: user.displayName,
      authorAvatarSeed: user.avatarSeed,
      authorContactMethod: user.contactMethod,
      authorContactValue: user.contactValue,
      type: post.type,
      status: 'open',
      title: post.title,
      description: post.description,
      tags: post.tags,
      photoDataUrl: null,
      cell8: user.cell8,
      cell6: user.cell6,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
}

console.log('Seeded 3 demo neighbors and 6 sample posts into local Firebase emulators.')
process.exit(0)
