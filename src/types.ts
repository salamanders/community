import type { Timestamp } from 'firebase/firestore'

export type PostType = 'give' | 'lend' | 'offer' | 'ask'

export type PostStatus = 'open' | 'on_loan'

export type ReachBand = 'walking' | 'nearby' | 'area' | 'wider'

export type ContactMethod = 'email' | 'sms' | 'google_chat' | 'messenger'

export interface UserProfile {
  uid: string
  displayName: string
  avatarSeed: string
  cell8: string
  cell6: string
  contactMethod: ContactMethod
  contactValue: string
  createdAt?: Timestamp | null
  updatedAt?: Timestamp | null
}

export interface PostJoiner {
  uid: string
  name: string
  avatarSeed: string
  contactMethod: ContactMethod
  contactValue: string
  joinedAt?: Timestamp | null
}

export interface NeighborPost {
  id: string
  authorId: string
  authorName: string
  authorAvatarSeed: string
  authorContactMethod: ContactMethod
  authorContactValue: string
  type: PostType
  status: PostStatus
  title: string
  description: string
  tags: string[]
  photoDataUrl: string | null
  cell8: string
  cell6: string
  joiners: PostJoiner[]
  totalJoinerCount: number
  createdAt?: Timestamp | null
  updatedAt?: Timestamp | null
}
