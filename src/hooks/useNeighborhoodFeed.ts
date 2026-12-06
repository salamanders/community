import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore'
import { useEffect, useMemo, useState } from 'react'
import { APP_CONFIG } from '../config'
import {
  getTagGroupId,
  inferTopicTags,
  isValidTagId,
  TAG_GROUPS,
} from '../lib/autoTags'
import {
  BOOK_BOX_GROUP_ID,
  BOOK_BOX_TAG_ID,
  hasNearbyBookBox,
  shouldShowBookBoxCard,
} from '../lib/bookBoxes'
import { db } from '../lib/firebase'
import { getParentCell6, getNeighborGrid, getReachBand, isWithinReachBand, selectAutoReachBand } from '../lib/plusCodes'
import { parseJoiners } from '../lib/joiners'
import type { ContactMethod, NeighborPost, PostType, ReachBand } from '../types'

export interface FeedPostWithDistance extends NeighborPost {
  reachBand: ReachBand
}

export interface NeighborhoodFeedResult {
  posts: FeedPostWithDistance[]
  availableGroups: string[]
  availableTagsInGroup: string[]
  showBookBoxCard: boolean
  loading: boolean
  error: string | null
}

function resolvePostTags(
  rawTags: unknown,
  title: string,
  description: string,
  type: PostType,
): string[] {
  if (Array.isArray(rawTags)) {
    const valid = rawTags.map(String).filter(isValidTagId).slice(0, 2)
    if (valid.length > 0) return valid
  }
  return inferTopicTags(title, description, type)
}

export function useNeighborhoodFeed(
  userCell8: string | null,
  blockedUids: string[],
  groupFilter: string | null,
  tagFilter: string | null,
): NeighborhoodFeedResult {
  const parentCell6 = userCell8 ? getParentCell6(userCell8) : null
  const regionCell6s = useMemo(
    () => (parentCell6 ? getNeighborGrid(parentCell6, 1) : []),
    [parentCell6],
  )
  const regionKey = parentCell6 ?? ''

  const [snapshotState, setSnapshotState] = useState<{
    key: string
    posts: NeighborPost[]
    error: string | null
  }>({ key: '', posts: [], error: null })

  useEffect(() => {
    if (!regionKey || regionCell6s.length === 0) return

    const q = query(
      collection(db, 'posts'),
      where('cell6', 'in', regionCell6s),
      orderBy('createdAt', 'desc'),
      limit(120),
    )

    return onSnapshot(
      q,
      (snap) => {
        const loaded: NeighborPost[] = snap.docs.map((d) => {
          const data = d.data()
          const type: PostType = data.type ?? 'give'
          const title = String(data.title ?? '')
          const description = String(data.description ?? '')
          const joiners = parseJoiners(data.joiners)
          return {
            id: d.id,
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Neighbor'),
            authorAvatarSeed: String(data.authorAvatarSeed ?? d.id),
            authorContactMethod: (data.authorContactMethod ?? 'email') as ContactMethod,
            authorContactValue: String(data.authorContactValue ?? ''),
            type,
            status: data.status === 'on_loan' ? 'on_loan' : 'open',
            title,
            description,
            tags: resolvePostTags(data.tags, title, description, type),
            photoDataUrl: data.photoDataUrl ?? null,
            cell8: String(data.cell8 ?? ''),
            cell6: String(data.cell6 ?? ''),
            joiners,
            totalJoinerCount: joiners.length,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          }
        })
        setSnapshotState({ key: regionKey, posts: loaded, error: null })
      },
      (err) => {
        setSnapshotState({ key: regionKey, posts: [], error: err.message })
      },
    )
  }, [regionKey, regionCell6s])

  return useMemo(() => {
    if (!userCell8 || !regionKey) {
      return {
        posts: [],
        availableGroups: [],
        availableTagsInGroup: [],
        showBookBoxCard: false,
        loading: false,
        error: null,
      }
    }

    const loading = snapshotState.key !== regionKey
    const rawPosts = loading ? [] : snapshotState.posts
    const error = loading ? null : snapshotState.error

    const blocked = new Set(blockedUids)
    const visibleBase = rawPosts
      .filter((p) => !blocked.has(p.authorId))
      .map((p) => ({
        ...p,
        joiners: p.joiners.filter((j) => !blocked.has(j.uid)),
        reachBand: getReachBand(userCell8, p.cell8),
      }))

    const openForAuto = visibleBase.filter((p) => p.status === 'open')
    const autoBand = selectAutoReachBand(
      userCell8,
      openForAuto,
      APP_CONFIG.autoReachMinPosts,
    )

    const inArea = visibleBase.filter((p) => isWithinReachBand(p.reachBand, autoBand))
    const hasBookBoxNearby = !loading && hasNearbyBookBox(userCell8)

    const presentGroups = new Set<string>()
    for (const p of inArea) {
      for (const tagId of p.tags) {
        const gid = getTagGroupId(tagId)
        if (gid) presentGroups.add(gid)
      }
    }
    if (hasBookBoxNearby) {
      presentGroups.add(BOOK_BOX_GROUP_ID)
    }
    const availableGroups = TAG_GROUPS.map((g) => g.id).filter((id) =>
      presentGroups.has(id),
    )

    const byGroup = groupFilter
      ? inArea.filter((p) => p.tags.some((t) => getTagGroupId(t) === groupFilter))
      : inArea

    const tagsInGroupSet = new Set<string>()
    if (groupFilter) {
      for (const p of byGroup) {
        for (const t of p.tags) {
          if (getTagGroupId(t) === groupFilter) tagsInGroupSet.add(t)
        }
      }
      if (hasBookBoxNearby && groupFilter === BOOK_BOX_GROUP_ID) {
        tagsInGroupSet.add(BOOK_BOX_TAG_ID)
      }
    }
    const availableTagsInGroup = Array.from(tagsInGroupSet)

    const posts = tagFilter
      ? byGroup.filter((p) => p.tags.includes(tagFilter))
      : byGroup

    const showBookBoxCard = shouldShowBookBoxCard(
      hasBookBoxNearby,
      groupFilter,
      tagFilter,
    )

    return {
      posts,
      availableGroups,
      availableTagsInGroup,
      showBookBoxCard,
      loading,
      error,
    }
  }, [userCell8, regionKey, snapshotState, blockedUids, groupFilter, tagFilter])
}
