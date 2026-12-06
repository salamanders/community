import assert from 'node:assert/strict'
import { deleteApp, initializeApp } from 'firebase/app'
import {
  connectFirestoreEmulator,
  doc,
  getDoc,
  getFirestore,
  setDoc,
  terminate,
  updateDoc,
} from 'firebase/firestore'

const PROJECT_ID = 'demo-good-together-rules-test'
const apps = []
const dbs = []

function makeContext(name, uid) {
  const app = initializeApp({ apiKey: 'demo-key', projectId: PROJECT_ID }, name)
  const db = getFirestore(app)
  connectFirestoreEmulator(
    db,
    '127.0.0.1',
    8080,
    uid ? { mockUserToken: { sub: uid, user_id: uid } } : undefined,
  )
  apps.push(app)
  dbs.push(db)
  return db
}

async function expectDenied(promise, label) {
  let allowed = false
  try {
    await promise
    allowed = true
  } catch (err) {
    assert.equal(err?.code, 'permission-denied', `${label}: expected permission-denied, got ${err?.code}`)
  }
  assert.equal(allowed, false, `${label}: expected denial but operation succeeded`)
}

await fetch(
  `http://127.0.0.1:8080/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`,
  { method: 'DELETE' },
)

const anonDb = makeContext('anon', null)
const mayaDb = makeContext('maya', 'maya')
const samDb = makeContext('sam', 'sam')

try {
  // 1. Unauthenticated users cannot read or write
  await expectDenied(getDoc(doc(anonDb, 'posts', 'drill-1')), 'anon read post')
  await expectDenied(
    setDoc(doc(anonDb, 'users', 'anon'), {
      displayName: 'Anon',
      avatarSeed: 'leaf-1',
      contactMethod: 'email',
      contactValue: 'a@example.com',
      cell8: '849VCWC8',
      cell6: '849VCW',
    }),
    'anon write profile',
  )

  // 2. Profile ownership, contact method, and Plus Code validation
  await setDoc(doc(mayaDb, 'users', 'maya'), {
    displayName: 'Maya',
    avatarSeed: 'sage-101',
    contactMethod: 'email',
    contactValue: 'maya@example.com',
    cell8: '849VCWC8',
    cell6: '849VCW',
  })
  await expectDenied(
    setDoc(doc(samDb, 'users', 'maya'), {
      displayName: 'Fake',
      avatarSeed: 'sage-101',
      contactMethod: 'email',
      contactValue: 'sam@example.com',
      cell8: '849VCWC8',
      cell6: '849VCW',
    }),
    'other user overwrite profile',
  )
  await expectDenied(
    setDoc(doc(samDb, 'users', 'sam'), {
      displayName: 'Sam',
      avatarSeed: 'cedar-202',
      contactMethod: 'fax',
      contactValue: '555-0100',
      cell8: '849VCWC8',
      cell6: '849VCW',
    }),
    'invalid contact method',
  )

  // 3. Private blocklist only readable by owner
  await setDoc(doc(mayaDb, 'users', 'maya', 'private', 'settings'), {
    blockedUids: ['sam'],
  })
  assert.equal((await getDoc(doc(mayaDb, 'users', 'maya', 'private', 'settings'))).exists(), true)
  await expectDenied(
    getDoc(doc(samDb, 'users', 'maya', 'private', 'settings')),
    'other user read private blocklist',
  )

  // 4. Post creation, photo cap, tags cap, and strict author ownership
  await setDoc(doc(mayaDb, 'posts', 'drill-1'), {
    authorId: 'maya',
    authorName: 'Maya',
    authorAvatarSeed: 'sage-101',
    authorContactMethod: 'email',
    authorContactValue: 'maya@example.com',
    type: 'lend',
    status: 'open',
    title: 'Cordless drill',
    description: '18V drill with bits.',
    tags: ['power-tools'],
    photoDataUrl: null,
    cell8: '849VCWC8',
    cell6: '849VCW',
  })
  await expectDenied(
    setDoc(doc(mayaDb, 'posts', 'too-many-tags'), {
      authorId: 'maya',
      authorName: 'Maya',
      authorAvatarSeed: 'sage-101',
      authorContactMethod: 'email',
      authorContactValue: 'maya@example.com',
      type: 'give',
      status: 'open',
      title: 'Too many tags',
      description: '',
      tags: ['garden-tools', 'power-tools', 'hand-tools'],
      photoDataUrl: null,
      cell8: '849VCWC8',
      cell6: '849VCW',
    }),
    'more than 2 tags rejected',
  )
  await expectDenied(
    setDoc(doc(mayaDb, 'posts', 'too-big'), {
      authorId: 'maya',
      authorName: 'Maya',
      authorAvatarSeed: 'sage-101',
      authorContactMethod: 'email',
      authorContactValue: 'maya@example.com',
      type: 'give',
      status: 'open',
      title: 'Big photo',
      description: '',
      tags: [],
      photoDataUrl: 'x'.repeat(260000),
      cell8: '849VCWC8',
      cell6: '849VCW',
    }),
    'oversized photo rejected',
  )
  await expectDenied(
    updateDoc(doc(samDb, 'posts', 'drill-1'), { status: 'on_loan' }),
    'other user edit post status',
  )
  await updateDoc(doc(mayaDb, 'posts', 'drill-1'), { status: 'on_loan' })

  console.log('All Firestore Security Rules assertions passed.')
} finally {
  await Promise.all(dbs.map((db) => terminate(db)))
  await Promise.all(apps.map((app) => deleteApp(app)))
}
