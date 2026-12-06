import assert from 'node:assert/strict'
import { deleteApp, initializeApp } from 'firebase/app'
import {
  connectFirestoreEmulator,
  deleteField,
  doc,
  FieldPath,
  getDoc,
  getFirestore,
  serverTimestamp,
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

function makeJoinerEntry(name = 'Sam', overrides = {}) {
  return {
    name,
    avatarSeed: `${name.toLowerCase()}-101`,
    contactMethod: 'email',
    contactValue: `${name.toLowerCase()}@example.com`,
    joinedAt: serverTimestamp(),
    ...overrides,
  }
}

await fetch(
  `http://127.0.0.1:8080/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`,
  { method: 'DELETE' },
)

const anonDb = makeContext('anon', null)
const mayaDb = makeContext('maya', 'maya')
const samDb = makeContext('sam', 'sam')
const emilyDb = makeContext('emily', 'emily')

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

  // 5. Ask joiners rules
  await expectDenied(
    setDoc(doc(mayaDb, 'posts', 'ask-stuffed'), {
      authorId: 'maya',
      authorName: 'Maya',
      authorAvatarSeed: 'sage-101',
      authorContactMethod: 'email',
      authorContactValue: 'maya@example.com',
      type: 'ask',
      status: 'open',
      title: 'Sewing machine lesson',
      description: 'Want to learn.',
      tags: ['sewing-mending'],
      photoDataUrl: null,
      cell8: '849VCWC8',
      cell6: '849VCW',
      joiners: {
        sam: makeJoinerEntry('Sam'),
      },
    }),
    'create post with non-empty joiners rejected',
  )

  await setDoc(doc(mayaDb, 'posts', 'ask-sewing-empty-map'), {
    authorId: 'maya',
    authorName: 'Maya',
    authorAvatarSeed: 'sage-101',
    authorContactMethod: 'email',
    authorContactValue: 'maya@example.com',
    type: 'ask',
    status: 'open',
    title: 'Sewing basics',
    description: '',
    tags: ['sewing-mending'],
    photoDataUrl: null,
    cell8: '849VCWC8',
    cell6: '849VCW',
    joiners: {},
  })

  await setDoc(doc(mayaDb, 'posts', 'ask-sewing'), {
    authorId: 'maya',
    authorName: 'Maya',
    authorAvatarSeed: 'sage-101',
    authorContactMethod: 'email',
    authorContactValue: 'maya@example.com',
    type: 'ask',
    status: 'open',
    title: 'Teach me how to use a sewing machine',
    description: 'New machine from my parents.',
    tags: ['sewing-mending'],
    photoDataUrl: null,
    cell8: '849VCWC8',
    cell6: '849VCW',
  })

  // Non-author joining an Ask succeeds
  await updateDoc(
    doc(samDb, 'posts', 'ask-sewing'),
    new FieldPath('joiners', 'sam'),
    makeJoinerEntry('Sam'),
  )

  // Author cannot join her own Ask
  await expectDenied(
    updateDoc(
      doc(mayaDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'maya'),
      makeJoinerEntry('Maya'),
    ),
    'author join own ask rejected',
  )

  // Non-ask post cannot be joined
  await expectDenied(
    updateDoc(
      doc(samDb, 'posts', 'drill-1'),
      new FieldPath('joiners', 'sam'),
      makeJoinerEntry('Sam'),
    ),
    'join non-ask post rejected',
  )

  // Joiner cannot modify other fields alongside joiners
  await expectDenied(
    updateDoc(
      doc(emilyDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'emily'),
      makeJoinerEntry('Emily'),
      'title',
      'Hijacked title',
    ),
    'joiner modify title rejected',
  )

  // Joiner cannot add or delete someone else's key
  await expectDenied(
    updateDoc(
      doc(emilyDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'other-uid'),
      makeJoinerEntry('Other'),
    ),
    'joiner write other uid rejected',
  )
  await expectDenied(
    updateDoc(
      doc(emilyDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'sam'),
      deleteField(),
    ),
    'joiner delete other uid rejected',
  )

  // Invalid joiner payload checks
  await expectDenied(
    updateDoc(
      doc(emilyDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'emily'),
      makeJoinerEntry('Emily', { contactMethod: 'fax' }),
    ),
    'joiner invalid contact method rejected',
  )
  await expectDenied(
    updateDoc(
      doc(emilyDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'emily'),
      {
        name: 'Emily',
        avatarSeed: 'emily-1',
        contactMethod: 'email',
        contactValue: 'emily@example.com',
        joinedAt: serverTimestamp(),
        extraField: 'nope',
      },
    ),
    'joiner extra field rejected',
  )
  await expectDenied(
    updateDoc(
      doc(emilyDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'emily'),
      {
        name: 'Emily',
        avatarSeed: 'emily-1',
        contactMethod: 'email',
        joinedAt: serverTimestamp(),
      },
    ),
    'joiner missing contactValue rejected',
  )

  // Emily joins validly
  await updateDoc(
    doc(emilyDb, 'posts', 'ask-sewing'),
    new FieldPath('joiners', 'emily'),
    makeJoinerEntry('Emily'),
  )

  // Author can edit title/description while joiners exist
  await updateDoc(doc(mayaDb, 'posts', 'ask-sewing'), {
    title: 'Teach us how to use a sewing machine',
    description: 'Weekends work best.',
  })

  // Author cannot switch type away from ask while joiners exist
  await expectDenied(
    updateDoc(doc(mayaDb, 'posts', 'ask-sewing'), { type: 'offer' }),
    'author switch type away from ask with joiners rejected',
  )

  // Author cannot add or edit joiners
  await expectDenied(
    updateDoc(
      doc(mayaDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'fake-neighbor'),
      makeJoinerEntry('Fake'),
    ),
    'author add joiner rejected',
  )
  await expectDenied(
    updateDoc(
      doc(mayaDb, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'sam'),
      makeJoinerEntry('Sam Edited'),
    ),
    'author edit joiner rejected',
  )

  // Author can remove one existing joiner; joiner can remove self
  await updateDoc(
    doc(mayaDb, 'posts', 'ask-sewing'),
    new FieldPath('joiners', 'emily'),
    deleteField(),
  )
  await updateDoc(
    doc(samDb, 'posts', 'ask-sewing'),
    new FieldPath('joiners', 'sam'),
    deleteField(),
  )

  // Now that joiners is empty, author may change type if desired
  await updateDoc(doc(mayaDb, 'posts', 'ask-sewing'), { type: 'ask' })

  // Cap of 20 joiners: 20 succeed, 21st denied
  for (let i = 1; i <= 20; i += 1) {
    const uid = `neighbor-${i}`
    const db = makeContext(uid, uid)
    await updateDoc(
      doc(db, 'posts', 'ask-sewing'),
      new FieldPath('joiners', uid),
      makeJoinerEntry(`Neighbor ${i}`),
    )
  }
  const db21 = makeContext('neighbor-21', 'neighbor-21')
  await expectDenied(
    updateDoc(
      doc(db21, 'posts', 'ask-sewing'),
      new FieldPath('joiners', 'neighbor-21'),
      makeJoinerEntry('Neighbor 21'),
    ),
    '21st joiner rejected by cap',
  )

  console.log('All Firestore Security Rules assertions passed.')
} finally {
  await Promise.all(dbs.map((db) => terminate(db)))
  await Promise.all(apps.map((app) => deleteApp(app)))
}
