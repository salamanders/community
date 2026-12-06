import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  FieldPath,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import type { ContactMethod, PostStatus, PostType, UserProfile } from '../types'
import { normalizeContactValue } from './contactMethods'
import { db } from './firebase'
import { getParentCell6 } from './plusCodes'

export async function saveUserProfile(
  uid: string,
  data: {
    displayName: string
    avatarSeed: string
    cell8: string
    contactMethod: ContactMethod
    contactValue: string
  },
  isNew: boolean,
): Promise<void> {
  const ref = doc(db, 'users', uid)
  await setDoc(
    ref,
    {
      displayName: data.displayName.trim(),
      avatarSeed: data.avatarSeed.trim(),
      cell8: data.cell8,
      cell6: getParentCell6(data.cell8),
      contactMethod: data.contactMethod,
      contactValue: normalizeContactValue(data.contactMethod, data.contactValue),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    },
    { merge: true },
  )
}

export async function updateBlockedUids(uid: string, blockedUids: string[]): Promise<void> {
  const ref = doc(db, 'users', uid, 'private', 'settings')
  await setDoc(
    ref,
    {
      blockedUids: Array.from(new Set(blockedUids)),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )
}

export interface CreatePostInput {
  type: PostType
  title: string
  description: string
  tags: string[]
  photoDataUrl: string | null
}

export async function createPost(
  profile: UserProfile,
  input: CreatePostInput,
): Promise<string> {
  const docRef = await addDoc(collection(db, 'posts'), {
    authorId: profile.uid,
    authorName: profile.displayName,
    authorAvatarSeed: profile.avatarSeed,
    authorContactMethod: profile.contactMethod,
    authorContactValue: profile.contactValue,
    type: input.type,
    status: 'open' satisfies PostStatus,
    title: input.title.trim(),
    description: input.description.trim(),
    tags: input.tags.slice(0, 2),
    photoDataUrl: input.photoDataUrl,
    cell8: profile.cell8,
    cell6: profile.cell6,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function editPost(
  postId: string,
  input: Partial<CreatePostInput> & { status?: PostStatus },
): Promise<void> {
  const ref = doc(db, 'posts', postId)
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  }
  if (input.type !== undefined) updatePayload.type = input.type
  if (input.title !== undefined) updatePayload.title = input.title.trim()
  if (input.description !== undefined) updatePayload.description = input.description.trim()
  if (input.tags !== undefined) updatePayload.tags = input.tags.slice(0, 2)
  if (input.photoDataUrl !== undefined) updatePayload.photoDataUrl = input.photoDataUrl
  if (input.status !== undefined) updatePayload.status = input.status

  await updateDoc(ref, updatePayload)
}

export async function deletePost(postId: string): Promise<void> {
  await deleteDoc(doc(db, 'posts', postId))
}

export async function joinAskPost(
  postId: string,
  profile: UserProfile,
): Promise<void> {
  await updateDoc(doc(db, 'posts', postId), new FieldPath('joiners', profile.uid), {
    name: profile.displayName,
    avatarSeed: profile.avatarSeed,
    contactMethod: profile.contactMethod,
    contactValue: profile.contactValue,
    joinedAt: serverTimestamp(),
  })
}

export async function removeAskJoiner(
  postId: string,
  targetUid: string,
): Promise<void> {
  await updateDoc(
    doc(db, 'posts', postId),
    new FieldPath('joiners', targetUid),
    deleteField(),
  )
}
