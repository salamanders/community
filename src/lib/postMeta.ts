import type { PostType } from '../types'

export interface PostTypeMeta {
  id: PostType
  label: string
  titlePlaceholder: string
  descriptionPlaceholder: string
  respondLabel: string
  badgeBg: string
  badgeText: string
}

export const POST_TYPE_META: Record<PostType, PostTypeMeta> = {
  give: {
    id: 'give',
    label: 'Give',
    titlePlaceholder: 'Example: Bag of lemons',
    descriptionPlaceholder: 'How many, condition, or good pickup times.',
    respondLabel: 'Ask for this',
    badgeBg: 'bg-[#E5EFE6]',
    badgeText: 'text-[#2D4A35]',
  },
  lend: {
    id: 'lend',
    label: 'Lend',
    titlePlaceholder: 'Example: Cordless drill',
    descriptionPlaceholder: 'What comes with it and when you need it back.',
    respondLabel: 'Borrow this',
    badgeBg: 'bg-[#F6E4DA]',
    badgeText: 'text-[#8F3E24]',
  },
  offer: {
    id: 'offer',
    label: 'Offer',
    titlePlaceholder: 'Example: Crochet lessons for beginners',
    descriptionPlaceholder: 'What you can teach or help with, and good times.',
    respondLabel: 'Ask about this',
    badgeBg: 'bg-[#F4EAD2]',
    badgeText: 'text-[#7A5616]',
  },
  ask: {
    id: 'ask',
    label: 'Ask',
    titlePlaceholder: 'Example: Help removing malware from my laptop',
    descriptionPlaceholder: 'What you need help with and good times.',
    respondLabel: 'I can help',
    badgeBg: 'bg-[#E2ECEE]',
    badgeText: 'text-[#285058]',
  },
}

export const POST_TYPES: readonly PostType[] = ['give', 'lend', 'offer', 'ask']
