import { useEffect, useId, useRef, useState } from 'react'
import { buildContactHref, getContactMeta } from '../lib/contactMethods'
import { POST_TYPE_META } from '../lib/postMeta'
import type { ContactMethod, NeighborPost, PostJoiner } from '../types'
import { BotanicalAvatar } from './BotanicalAvatar'

interface ContactModalProps {
  post: NeighborPost
  currentUid: string
  onClose: () => void
  onBlockUser: (targetUid: string, targetName: string) => void
  onRemoveJoiner?: (post: NeighborPost, joiner: PostJoiner) => Promise<void>
}

interface NeighborContactBlockProps {
  name: string
  avatarSeed: string
  contactMethod: ContactMethod
  contactValue: string
  subjectTitle: string
  onBlock: () => void
  onRemove?: () => void
  removing?: boolean
}

function NeighborContactBlock({
  name,
  avatarSeed,
  contactMethod,
  contactValue,
  subjectTitle,
  onBlock,
  onRemove,
  removing = false,
}: NeighborContactBlockProps) {
  const contactMeta = getContactMeta(contactMethod)
  const href = buildContactHref(contactMethod, contactValue, subjectTitle)
  const isExternal =
    contactMethod === 'google_chat' || contactMethod === 'messenger'

  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(contactValue)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore if clipboard access is blocked
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <BotanicalAvatar seed={avatarSeed} name={name} size="md" />
        <div>
          <div className="text-sm font-semibold text-walnut">{name}</div>
          <div className="text-xs text-walnut-muted">
            Prefers {contactMeta.label}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-linen/75 border border-border-warm p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-walnut break-all">
            {contactValue}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={
              copied
                ? `Copied ${name}'s contact info`
                : `Copy ${name}'s contact info`
            }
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
        aria-label={`${contactMeta.actionLabel} (${name})`}
        className="block w-full text-center rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium py-2.5 text-sm transition-colors"
      >
        {contactMeta.actionLabel}
      </a>

      <div className="pt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        {onRemove && (
          <button
            type="button"
            disabled={removing}
            onClick={onRemove}
            aria-label={`Take off this listing: ${name}`}
            className="text-xs text-walnut-muted hover:text-terracotta-dark underline underline-offset-2 cursor-pointer disabled:opacity-60"
          >
            {removing ? 'Taking off…' : 'Take off this listing'}
          </button>
        )}
        <button
          type="button"
          onClick={onBlock}
          className="text-xs text-walnut-muted hover:text-terracotta-dark underline underline-offset-2 cursor-pointer"
        >
          Stop seeing {name}
        </button>
      </div>
    </div>
  )
}

export function ContactModal({
  post,
  currentUid,
  onClose,
  onBlockUser,
  onRemoveJoiner,
}: ContactModalProps) {
  const typeMeta = POST_TYPE_META[post.type]
  const isAuthor = post.authorId === currentUid
  const joiners = post.type === 'ask' ? post.joiners : []

  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const onCloseRef = useRef(onClose)

  const [removingUid, setRemovingUid] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      onCloseRef.current()
    }
    dialog.addEventListener('close', handleClose)
    if (!dialog.open) {
      dialog.showModal()
    }

    let cleanupPointer: (() => void) | undefined
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
      }
      let pressedOutside = false
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = outside(e)
      }
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) {
          dialog.close()
        }
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      cleanupPointer = () => {
        dialog.removeEventListener('pointerdown', onPointerDown)
        dialog.removeEventListener('pointerup', onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      cleanupPointer?.()
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  async function handleRemoveJoiner(joiner: PostJoiner) {
    if (!onRemoveJoiner) return
    setRemovingUid(joiner.uid)
    setRemoveError(null)
    try {
      await onRemoveJoiner(post, joiner)
    } catch {
      setRemoveError('Could not take neighbor off right now.')
    } finally {
      setRemovingUid(null)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="craft-dialog m-auto w-[min(28rem,calc(100vw-2rem))] bg-transparent p-0 border-0 rounded-3xl text-inherit"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="craft-card rounded-3xl w-full p-6 space-y-5 max-h-[85vh] overflow-y-auto overscroll-contain">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${typeMeta.badgeBg} ${typeMeta.badgeText}`}>
              {typeMeta.label}
            </span>
            <h1 id={titleId} className="font-display text-xl font-semibold text-walnut">
              {post.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>

        {removeError && (
          <p
            role="alert"
            className="rounded-xl bg-terracotta-soft px-3 py-2 text-xs text-terracotta-dark"
          >
            {removeError}
          </p>
        )}

        {!isAuthor && (
          <NeighborContactBlock
            name={post.authorName}
            avatarSeed={post.authorAvatarSeed}
            contactMethod={post.authorContactMethod}
            contactValue={post.authorContactValue}
            subjectTitle={post.title}
            onBlock={() => onBlockUser(post.authorId, post.authorName)}
          />
        )}

        {(isAuthor || joiners.length > 0) && (
          <section
            className={
              isAuthor
                ? 'space-y-4'
                : 'pt-4 border-t border-border-warm/80 space-y-4'
            }
          >
            <h2 className="text-sm font-semibold text-walnut">
              Also asking for this
            </h2>

            {joiners.length === 0 ? (
              <p className="text-sm text-walnut-muted">
                No other neighbors are asking right now.
              </p>
            ) : (
              <ul className="space-y-5">
                {joiners.map((joiner, idx) => (
                  <li
                    key={joiner.uid}
                    className={
                      idx > 0 ? 'pt-5 border-t border-border-warm/80' : ''
                    }
                  >
                    <NeighborContactBlock
                      name={joiner.name}
                      avatarSeed={joiner.avatarSeed}
                      contactMethod={joiner.contactMethod}
                      contactValue={joiner.contactValue}
                      subjectTitle={post.title}
                      onBlock={() => onBlockUser(joiner.uid, joiner.name)}
                      onRemove={
                        isAuthor && onRemoveJoiner
                          ? () => handleRemoveJoiner(joiner)
                          : undefined
                      }
                      removing={removingUid === joiner.uid}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </dialog>
  )
}
