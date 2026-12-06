import { getTagLabel } from '../lib/autoTags'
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
}: PostCardProps) {
  const isMine = post.authorId === currentUid
  const typeMeta = POST_TYPE_META[post.type]
  const distanceMeta = reachBand ? getReachBandMeta(reachBand) : null
  const primaryTag = post.tags[0] ?? null
  const isBorrowed = post.status === 'on_loan'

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

        <div className="mt-auto pt-3 border-t border-border-warm/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BotanicalAvatar seed={post.authorAvatarSeed} name={post.authorName} size="sm" />
            <div className="text-sm font-medium text-walnut truncate">
              {post.authorName}
              {isMine && <span className="text-xs text-walnut-muted font-normal"> (You)</span>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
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
      </div>
    </article>
  )
}
