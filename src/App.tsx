import { useMemo, useState } from 'react'
import { AuthGate } from './components/AuthGate'
import { BookBoxCard } from './components/BookBoxCard'
import { ContactModal } from './components/ContactModal'
import { InviteModal } from './components/InviteModal'
import { OnboardingModal } from './components/OnboardingModal'
import { PostCard } from './components/PostCard'
import { PostComposerModal } from './components/PostComposerModal'
import { APP_CONFIG } from './config'
import { useAuthAndProfile } from './hooks/useAuthAndProfile'
import { useNeighborhoodFeed } from './hooks/useNeighborhoodFeed'
import { getGroupLabel, getTagGroupId, getTagLabel } from './lib/autoTags'
import { signOutUser } from './lib/firebase'
import {
  deletePost,
  editPost,
  joinAskPost,
  removeAskJoiner,
  updateBlockedUids,
} from './lib/firestoreApi'
import { normalizeToCell8 } from './lib/plusCodes'
import type { NeighborPost, PostJoiner } from './types'

export default function App() {
  const { authUser, authReady, profile, profileReady, blockedUids } =
    useAuthAndProfile()

  const invitedCell8 = useMemo(() => {
    const param = new URLSearchParams(window.location.search).get('area')
    return param ? normalizeToCell8(param) : null
  }, [])

  const [groupFilter, setGroupFilter] = useState<string | null>(null)
  const [tagFilter, setTagFilter] = useState<string | null>(null)

  const [showComposer, setShowComposer] = useState(false)
  const [editingPost, setEditingPost] = useState<NeighborPost | null>(null)
  const [contactPostId, setContactPostId] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showInvite, setShowInvite] = useState(false)

  const feed = useNeighborhoodFeed(
    profile?.cell8 ?? null,
    blockedUids,
    groupFilter,
    tagFilter,
  )

  const contactPost = useMemo(
    () =>
      contactPostId
        ? feed.posts.find((p) => p.id === contactPostId) ?? null
        : null,
    [contactPostId, feed.posts],
  )

  if (!authReady || (authUser && !profileReady)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-walnut-muted">
        Opening {APP_CONFIG.name}…
      </div>
    )
  }

  if (!authUser) {
    return <AuthGate />
  }

  if (!profile) {
    return (
      <OnboardingModal
        uid={authUser.uid}
        existingProfile={null}
        suggestedCell8={invitedCell8}
        suggestedName={authUser.displayName ?? ''}
        suggestedEmail={authUser.email ?? ''}
      />
    )
  }

  async function handleDeletePost(post: NeighborPost) {
    if (!window.confirm(`Remove "${post.title}"?`)) return
    await deletePost(post.id)
  }

  async function handleToggleLoan(post: NeighborPost) {
    await editPost(post.id, {
      status: post.status === 'on_loan' ? 'open' : 'on_loan',
    })
  }

  async function handleJoinAsk(post: NeighborPost) {
    if (!profile) return
    await joinAskPost(post.id, profile)
  }

  async function handleLeaveAsk(post: NeighborPost) {
    if (!profile) return
    await removeAskJoiner(post.id, profile.uid)
  }

  async function handleRemoveJoiner(post: NeighborPost, joiner: PostJoiner) {
    if (!window.confirm(`Take ${joiner.name} off "${post.title}"?`)) return
    await removeAskJoiner(post.id, joiner.uid)
  }

  async function handleBlockUser(
    targetUid: string,
    targetName: string,
  ): Promise<boolean> {
    if (!authUser) return false
    if (!window.confirm(`Stop seeing anything from ${targetName}?`)) return false
    await updateBlockedUids(authUser.uid, [...blockedUids, targetUid])
    return true
  }

  async function handleResetHidden() {
    if (!authUser) return
    if (!window.confirm('See all hidden neighbors again?')) return
    await updateBlockedUids(authUser.uid, [])
  }

  function handleSelectGroup(groupId: string) {
    if (groupFilter === groupId) {
      setGroupFilter(null)
      setTagFilter(null)
    } else {
      setGroupFilter(groupId)
      setTagFilter(null)
    }
  }

  function handleSelectTag(tagId: string) {
    if (tagFilter === tagId) {
      setTagFilter(null)
      return
    }
    const parentGroup = getTagGroupId(tagId)
    if (parentGroup) setGroupFilter(parentGroup)
    setTagFilter(tagId)
  }

  function clearFilters() {
    setGroupFilter(null)
    setTagFilter(null)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-linen/95 backdrop-blur-md border-b border-border-warm">
        <div className="max-w-5xl mx-auto px-4 sm:px-5 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src="/app-icon.svg" alt="" className="w-7 h-7 rounded-lg" />
            <span className="font-display text-lg font-semibold text-walnut">
              {APP_CONFIG.name}
            </span>
          </div>

          <button
            id="btn-new-post"
            type="button"
            onClick={() => {
              setEditingPost(null)
              setShowComposer(true)
            }}
            className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-4 py-2 text-sm transition-colors cursor-pointer"
          >
            Ask / Offer
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-5 py-6 space-y-5">
        {feed.availableGroups.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={clearFilters}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors cursor-pointer ${
                  !groupFilter && !tagFilter
                    ? 'bg-walnut text-paper border-walnut'
                    : 'bg-paper text-walnut border-border-warm hover:bg-linen-deep'
                }`}
              >
                Everything
              </button>
              {feed.availableGroups.map((groupId) => {
                const active = groupFilter === groupId
                return (
                  <button
                    key={groupId}
                    type="button"
                    onClick={() => handleSelectGroup(groupId)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-sage text-paper border-sage'
                        : 'bg-paper text-walnut border-border-warm hover:bg-linen-deep'
                    }`}
                  >
                    {getGroupLabel(groupId)}
                  </button>
                )
              })}
            </div>

            {groupFilter && feed.availableTagsInGroup.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {feed.availableTagsInGroup.map((tagId) => {
                  const active = tagFilter === tagId
                  return (
                    <button
                      key={tagId}
                      type="button"
                      onClick={() => handleSelectTag(tagId)}
                      className={`rounded-full px-3 py-1 text-xs border transition-colors cursor-pointer ${
                        active
                          ? 'bg-walnut text-paper border-walnut font-medium'
                          : 'bg-linen-deep text-walnut border-border-warm hover:bg-border-warm'
                      }`}
                    >
                      {getTagLabel(tagId)}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {feed.error && (
          <div role="alert" className="rounded-2xl bg-terracotta-soft px-4 py-3 text-sm text-terracotta-dark">
            Could not load listings: {feed.error}
          </div>
        )}

        {feed.loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="craft-card rounded-2xl h-44 animate-pulse bg-linen-deep/60"
              />
            ))}
          </div>
        ) : feed.posts.length === 0 && !feed.showBookBoxCard ? (
          <div className="craft-card rounded-3xl p-8 text-center space-y-4">
            <p className="text-base font-medium text-walnut">
              {groupFilter || tagFilter
                ? 'Nothing listed in this topic yet.'
                : 'Nothing listed nearby yet.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {groupFilter || tagFilter ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-4 py-2 text-sm cursor-pointer"
                >
                  Show everything
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPost(null)
                      setShowComposer(true)
                    }}
                    className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-4 py-2 text-sm cursor-pointer"
                  >
                    Ask / Offer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInvite(true)}
                    className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep text-walnut font-medium px-4 py-2 text-sm cursor-pointer"
                  >
                    Invite a neighbor
                  </button>
                </>
              )}
            </div>
          </div>
        ) : feed.posts.length === 0 && !groupFilter && !tagFilter ? (
          <div className="space-y-4">
            <div className="craft-card rounded-3xl p-8 text-center space-y-4">
              <p className="text-base font-medium text-walnut">
                Nothing listed nearby yet.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPost(null)
                    setShowComposer(true)
                  }}
                  className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-4 py-2 text-sm cursor-pointer"
                >
                  Ask / Offer
                </button>
                <button
                  type="button"
                  onClick={() => setShowInvite(true)}
                  className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep text-walnut font-medium px-4 py-2 text-sm cursor-pointer"
                >
                  Invite a neighbor
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BookBoxCard onSelectTag={handleSelectTag} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feed.posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                reachBand={post.reachBand}
                currentUid={profile.uid}
                onContact={(p) => setContactPostId(p.id)}
                onSelectTag={handleSelectTag}
                onEdit={(p) => {
                  setEditingPost(p)
                  setShowComposer(true)
                }}
                onDelete={handleDeletePost}
                onToggleLoan={handleToggleLoan}
                onJoinAsk={handleJoinAsk}
                onLeaveAsk={handleLeaveAsk}
              />
            ))}
            {feed.showBookBoxCard && (
              <BookBoxCard onSelectTag={handleSelectTag} />
            )}
          </div>
        )}
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 sm:px-5 py-6 mt-4 border-t border-border-warm/80 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-walnut-muted">
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="hover:text-walnut underline underline-offset-2 cursor-pointer"
        >
          Change my name, area, or contact
        </button>
        <button
          type="button"
          onClick={() => setShowInvite(true)}
          className="hover:text-walnut underline underline-offset-2 cursor-pointer"
        >
          Invite a neighbor
        </button>
        {blockedUids.length > 0 && (
          <button
            type="button"
            onClick={handleResetHidden}
            className="hover:text-walnut underline underline-offset-2 cursor-pointer"
          >
            See hidden neighbors again ({blockedUids.length})
          </button>
        )}
        <button
          type="button"
          onClick={() => signOutUser()}
          className="hover:text-walnut underline underline-offset-2 cursor-pointer"
        >
          Sign out
        </button>
      </footer>

      {showComposer && (
        <PostComposerModal
          profile={profile}
          editingPost={editingPost}
          onClose={() => {
            setShowComposer(false)
            setEditingPost(null)
          }}
        />
      )}

      {contactPost && (
        <ContactModal
          post={contactPost}
          currentUid={profile.uid}
          onClose={() => setContactPostId(null)}
          onBlockUser={(uid, name) => {
            const targetAuthorId = contactPost.authorId
            void handleBlockUser(uid, name).then((blocked) => {
              if (blocked && uid === targetAuthorId) {
                setContactPostId(null)
              }
            })
          }}
          onRemoveJoiner={handleRemoveJoiner}
        />
      )}

      {showSettings && (
        <OnboardingModal
          uid={authUser.uid}
          existingProfile={profile}
          suggestedEmail={authUser.email ?? ''}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showInvite && (
        <InviteModal cell8={profile.cell8} onClose={() => setShowInvite(false)} />
      )}
    </div>
  )
}
