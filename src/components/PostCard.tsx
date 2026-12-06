import { useEffect, useId, useRef, useState } from 'react'
import { getTagLabel } from '../lib/autoTags'
import { formatJoinerNames } from '../lib/joiners'
import { getReachBandMeta } from '../lib/plusCodes'
import { POST_TYPE_META } from '../lib/postMeta'
import type { NeighborPost, ReachBand } from '../types'
import { BotanicalAvatar } from './BotanicalAvatar'

interface PostCardProps {
  post: NeighborPost
  reachBand?: ReachBand
  currentUid: string
  onContact: (post: NeighborPost) => void
  onSelectTag?: (tagId: string) => void
  onEdit: (post: NeighborPost) => void
  onDelete: (post: NeighborPost) => void
  onToggleLoan: (post: NeighborPost) => void
  onJoinAsk: (post: NeighborPost) => Promise<void>
  onLeaveAsk: (post: NeighborPost) => Promise<void>
}

export function PostCard({
  post,
  reachBand,
  currentUid,
  onContact,
  onSelectTag,
  onEdit,
  onDelete,
  onToggleLoan,
  onJoinAsk,
  onLeaveAsk,
}: PostCardProps) {
  const isMine = post.authorId === currentUid
  const typeMeta = POST_TYPE_META[post.type]
  const distanceMeta = reachBand ? getReachBandMeta(reachBand) : null
  const primaryTag = post.tags[0] ?? null
  const isBorrowed = post.status === 'on_loan'
  const isAsk = post.type === 'ask'
  const visibleJoiners = isAsk ? post.joiners : []
  const isJoined = visibleJoiners.some((j) => j.uid === currentUid)

  const [confirmingJoin, setConfirmingJoin] = useState(false)
  const [joinBusy, setJoinBusy] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)

  const showJoinConfirm = !isMine && isAsk && !isJoined && confirmingJoin

  const confirmPromptId = useId()
  const cancelBtnRef = useRef<HTMLButtonElement>(null)
  const joinBtnRef = useRef<HTMLButtonElement>(null)
  const leaveBtnRef = useRef<HTMLButtonElement>(null)
  const pendingFocusRef = useRef<'join' | 'leave' | null>(null)

  useEffect(() => {
    if (showJoinConfirm) {
      cancelBtnRef.current?.focus()
    }
  }, [showJoinConfirm])

  useEffect(() => {
    if (pendingFocusRef.current === 'join' && !showJoinConfirm && !isJoined) {
      pendingFocusRef.current = null
      joinBtnRef.current?.focus()
    } else if (pendingFocusRef.current === 'leave' && isJoined) {
      pendingFocusRef.current = null
      leaveBtnRef.current?.focus()
    }
  }, [showJoinConfirm, isJoined])

  async function handleConfirmJoin() {
    setJoinBusy(true)
    setJoinError(null)
    try {
      pendingFocusRef.current = 'leave'
      await onJoinAsk(post)
      setConfirmingJoin(false)
    } catch {
      pendingFocusRef.current = null
      setJoinError('Could not add you right now.')
    } finally {
      setJoinBusy(false)
    }
  }

  async function handleLeave() {
    setJoinBusy(true)
    setJoinError(null)
    setConfirmingJoin(false)
    try {
      pendingFocusRef.current = 'join'
      await onLeaveAsk(post)
    } catch {
      pendingFocusRef.current = null
      setJoinError('Could not take you off right now.')
    } finally {
      setJoinBusy(false)
    }
  }

  const authorContactCountLabel =
    visibleJoiners.length === 1
      ? 'Contact 1 neighbor'
      : `Contact ${visibleJoiners.length} neighbors`

  return (
    <article className="craft-card craft-card-interactive rounded-2xl overflow-hidden flex flex-col">
      {post.photoDataUrl && (
        <div className="bg-linen aspect-[16/10] w-full overflow-hidden border-b border-border-warm">
          <img
            src={post.photoDataUrl}
            alt={post.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${typeMeta.badgeBg} ${typeMeta.badgeText}`}>
              {typeMeta.label}
            </span>
            {primaryTag &&
              (onSelectTag ? (
                <button
                  type="button"
                  onClick={() => onSelectTag(primaryTag)}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-linen-deep hover:bg-border-warm text-walnut cursor-pointer transition-colors"
                >
                  {getTagLabel(primaryTag)}
                </button>
              ) : (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-linen-deep text-walnut">
                  {getTagLabel(primaryTag)}
                </span>
              ))}
            {isBorrowed && (
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#F6E4DA] text-[#964328]">
                Borrowed
              </span>
            )}
          </div>

          {distanceMeta && (
            <span className="text-xs text-walnut-muted">{distanceMeta.label}</span>
          )}
        </div>

        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-walnut leading-snug">
            {post.title}
          </h2>
          {post.description && (
            <p className="text-sm text-walnut-muted leading-relaxed whitespace-pre-line">
              {post.description}
            </p>
          )}
        </div>

        <div className="mt-auto space-y-2.5">
          {visibleJoiners.length > 0 && (
            <p className="text-xs text-walnut-muted leading-relaxed">
              Also asking: {formatJoinerNames(visibleJoiners, currentUid)}
            </p>
          )}

          {joinError && (
            <p
              role="alert"
              className="rounded-xl bg-terracotta-soft px-3 py-2 text-xs text-terracotta-dark"
            >
              {joinError}
            </p>
          )}

          <div className="pt-3 border-t border-border-warm/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <BotanicalAvatar seed={post.authorAvatarSeed} name={post.authorName} size="sm" />
              <div className="text-sm font-medium text-walnut truncate">
                {post.authorName}
                {isMine && <span className="text-xs text-walnut-muted font-normal"> (You)</span>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isMine ? (
                <>
                  {post.type === 'lend' && (
                    <button
                      type="button"
                      onClick={() => onToggleLoan(post)}
                      className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
                    >
                      {isBorrowed ? 'Returned' : 'Borrowed'}
                    </button>
                  )}
                  {isAsk && visibleJoiners.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onContact(post)}
                      className="rounded-xl bg-sage hover:bg-sage-dark text-paper px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    >
                      {authorContactCountLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEdit(post)}
                    className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(post)}
                    className="rounded-xl border border-border-warm hover:border-terracotta/40 hover:bg-terracotta-soft px-3 py-1.5 text-xs font-medium text-walnut-muted hover:text-terracotta-dark cursor-pointer"
                  >
                    Remove
                  </button>
                </>
              ) : isAsk ? (
                isJoined ? (
                  <button
                    ref={leaveBtnRef}
                    type="button"
                    disabled={joinBusy}
                    onClick={handleLeave}
                    className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-2 text-xs font-medium text-walnut cursor-pointer disabled:opacity-60"
                  >
                    {joinBusy ? 'Updating…' : 'Take me off'}
                  </button>
                ) : !showJoinConfirm ? (
                  <>
                    <button
                      ref={joinBtnRef}
                      type="button"
                      onClick={() => {
                        setJoinError(null)
                        setConfirmingJoin(true)
                      }}
                      className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-2 text-xs font-medium text-walnut cursor-pointer"
                    >
                      I need this too
                    </button>
                    <button
                      type="button"
                      onClick={() => onContact(post)}
                      className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-3.5 py-2 text-xs transition-colors cursor-pointer"
                    >
                      {typeMeta.respondLabel}
                    </button>
                  </>
                ) : null
              ) : (
                !isBorrowed && (
                  <button
                    type="button"
                    onClick={() => onContact(post)}
                    className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-3.5 py-2 text-xs transition-colors cursor-pointer"
                  >
                    {typeMeta.respondLabel}
                  </button>
                )
              )}
            </div>
          </div>

          {showJoinConfirm && (
            <div className="rounded-xl bg-linen/85 border border-border-warm p-3 space-y-2.5">
              <p id={confirmPromptId} className="text-xs text-walnut leading-relaxed">
                Share your contact info with {post.authorName} and helpers?
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  disabled={joinBusy}
                  onClick={() => {
                    pendingFocusRef.current = 'join'
                    setJoinError(null)
                    setConfirmingJoin(false)
                  }}
                  className="rounded-xl border border-border-warm bg-paper hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={joinBusy}
                  aria-describedby={confirmPromptId}
                  onClick={handleConfirmJoin}
                  className="rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-3.5 py-1.5 text-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {joinBusy ? 'Adding…' : 'Yes, add me'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
