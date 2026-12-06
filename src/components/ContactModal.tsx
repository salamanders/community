import { useState } from 'react'
import { buildContactHref, getContactMeta } from '../lib/contactMethods'
import { POST_TYPE_META } from '../lib/postMeta'
import type { NeighborPost } from '../types'
import { BotanicalAvatar } from './BotanicalAvatar'

interface ContactModalProps {
  post: NeighborPost
  onClose: () => void
  onBlockAuthor: (authorUid: string, authorName: string) => void
}

export function ContactModal({
  post,
  onClose,
  onBlockAuthor,
}: ContactModalProps) {
  const typeMeta = POST_TYPE_META[post.type]
  const contactMeta = getContactMeta(post.authorContactMethod)
  const href = buildContactHref(
    post.authorContactMethod,
    post.authorContactValue,
    post.title,
  )
  const isExternal =
    post.authorContactMethod === 'google_chat' ||
    post.authorContactMethod === 'messenger'

  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(post.authorContactValue)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore if clipboard access is blocked
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-walnut/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="craft-card rounded-3xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${typeMeta.badgeBg} ${typeMeta.badgeText}`}>
              {typeMeta.label}
            </span>
            <h2 className="font-display text-xl font-semibold text-walnut">{post.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="flex items-center gap-3">
          <BotanicalAvatar seed={post.authorAvatarSeed} name={post.authorName} size="md" />
          <div>
            <div className="text-sm font-semibold text-walnut">{post.authorName}</div>
            <div className="text-xs text-walnut-muted">
              Prefers {contactMeta.label}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-linen/75 border border-border-warm p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-walnut break-all">
              {post.authorContactValue}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-xl border border-border-warm bg-paper hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer shrink-0"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-xs text-walnut-muted">{contactMeta.helper}</p>
        </div>

        <a
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="block w-full text-center rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium py-2.5 text-sm transition-colors"
        >
          {contactMeta.actionLabel}
        </a>

        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => onBlockAuthor(post.authorId, post.authorName)}
            className="text-xs text-walnut-muted hover:text-terracotta-dark underline underline-offset-2 cursor-pointer"
          >
            Stop seeing {post.authorName}
          </button>
        </div>
      </div>
    </div>
  )
}
