import { useState } from 'react'
import { inferTopicTags } from '../lib/autoTags'
import { createPost, editPost } from '../lib/firestoreApi'
import { compressPhotoForFirestore } from '../lib/imageCompression'
import { POST_TYPE_META, POST_TYPES } from '../lib/postMeta'
import type { NeighborPost, PostType, UserProfile } from '../types'

interface PostComposerModalProps {
  profile: UserProfile
  editingPost?: NeighborPost | null
  onClose: () => void
}

export function PostComposerModal({
  profile,
  editingPost,
  onClose,
}: PostComposerModalProps) {
  const [type, setType] = useState<PostType>(editingPost?.type ?? 'give')
  const [title, setTitle] = useState(editingPost?.title ?? '')
  const [description, setDescription] = useState(editingPost?.description ?? '')
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(
    editingPost?.photoDataUrl ?? null,
  )
  const [compressing, setCompressing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const meta = POST_TYPE_META[type]
  const lockTypeToAsk = Boolean(
    editingPost && editingPost.type === 'ask' && editingPost.totalJoinerCount > 0,
  )

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setCompressing(true)
    try {
      const compressed = await compressPhotoForFirestore(file)
      setPhotoDataUrl(compressed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.')
    } finally {
      setCompressing(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Enter a short title.')
      return
    }
    setSaving(true)
    setError(null)
    const tags = inferTopicTags(title, description, type)
    try {
      if (editingPost) {
        await editPost(editingPost.id, {
          type,
          title,
          description,
          tags,
          photoDataUrl,
        })
      } else {
        await createPost(profile, {
          type,
          title,
          description,
          tags,
          photoDataUrl,
        })
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-walnut/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="craft-card rounded-3xl w-full max-w-lg p-6 sm:p-7 my-auto space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-walnut">
            {editingPost ? 'Change listing' : 'Ask or offer'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-warm bg-linen hover:bg-linen-deep px-3 py-1.5 text-xs font-medium text-walnut cursor-pointer"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="grid grid-cols-4 gap-2">
              {POST_TYPES.map((t) => {
                const item = POST_TYPE_META[t]
                const active = type === t
                const lockedOut = lockTypeToAsk && t !== 'ask'
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={lockedOut}
                    onClick={() => {
                      if (!lockedOut) setType(t)
                    }}
                    className={`rounded-xl py-2 px-2 text-sm font-semibold border transition-colors ${
                      active
                        ? `${item.badgeBg} ${item.badgeText} border-current/30`
                        : 'bg-linen/70 text-walnut-muted border-border-warm hover:bg-linen-deep'
                    } ${
                      lockedOut
                        ? 'opacity-45 cursor-not-allowed hover:bg-linen/70'
                        : 'cursor-pointer'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
            {lockTypeToAsk && (
              <p className="text-xs text-walnut-muted">
                Other neighbors joined this Ask, so the type stays Ask.
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="post-title" className="block text-sm font-medium text-walnut">
              What is it?
            </label>
            <input
              id="post-title"
              type="text"
              required
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={meta.titlePlaceholder}
              className="w-full rounded-xl border border-border-warm bg-paper px-3.5 py-2.5 text-sm text-walnut focus:outline-none focus:border-sage"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="post-description" className="block text-sm font-medium text-walnut">
              More info (optional)
            </label>
            <textarea
              id="post-description"
              rows={3}
              maxLength={1200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={meta.descriptionPlaceholder}
              className="w-full rounded-xl border border-border-warm bg-paper px-3.5 py-2.5 text-sm text-walnut focus:outline-none focus:border-sage resize-y"
            />
          </div>

          {photoDataUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-border-warm bg-linen">
              <img
                src={photoDataUrl}
                alt="Uploaded photo preview"
                className="w-full max-h-52 object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                className="absolute top-2.5 right-2.5 rounded-lg bg-walnut/85 text-paper px-3 py-1.5 text-xs font-medium hover:bg-walnut cursor-pointer"
              >
                Remove photo
              </button>
            </div>
          ) : (
            <label className="flex items-center justify-center rounded-xl border border-dashed border-border-warm bg-linen/60 hover:bg-linen-deep py-3 px-4 text-sm font-medium text-walnut cursor-pointer transition-colors">
              <span>{compressing ? 'Preparing photo…' : 'Add a photo (optional)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                disabled={compressing}
                className="sr-only"
              />
            </label>
          )}

          {error && (
            <div role="alert" className="rounded-xl bg-terracotta-soft px-4 py-2.5 text-sm text-terracotta-dark">
              {error}
            </div>
          )}

          <button
            id="btn-submit-post"
            type="submit"
            disabled={saving || compressing}
            className="w-full rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving…' : editingPost ? 'Save' : 'Share with neighbors'}
          </button>
        </form>
      </div>
    </div>
  )
}
