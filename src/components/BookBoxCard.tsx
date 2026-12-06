import { getTagLabel } from '../lib/autoTags'
import { BOOK_BOX_TAG_ID, LITTLE_FREE_LIBRARY_MAP_URL } from '../lib/bookBoxes'
import { getReachBandMeta } from '../lib/plusCodes'

interface BookBoxCardProps {
  onSelectTag?: (tagId: string) => void
}

export function BookBoxCard({ onSelectTag }: BookBoxCardProps) {
  const walkingLabel = getReachBandMeta('walking').label
  const tagLabel = getTagLabel(BOOK_BOX_TAG_ID)

  return (
    <article className="craft-card craft-card-interactive craft-card-spot rounded-2xl overflow-hidden flex flex-col">
      <div className="p-5 flex-1 flex flex-col gap-3">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-linen-deep text-walnut">
                Neighborhood spot
              </span>
              {onSelectTag ? (
                <button
                  type="button"
                  onClick={() => onSelectTag(BOOK_BOX_TAG_ID)}
                  className="inline-flex items-center min-h-6 text-xs px-2.5 py-0.5 rounded-full bg-paper hover:bg-border-warm text-walnut border border-border-warm cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                >
                  {tagLabel}
                </button>
              ) : (
                <span className="inline-flex items-center min-h-6 text-xs px-2.5 py-0.5 rounded-full bg-paper text-walnut border border-border-warm">
                  {tagLabel}
                </span>
              )}
            </div>

            <span className="text-xs text-walnut-muted">{walkingLabel}</span>
          </div>

          <h2 className="font-display text-lg font-semibold text-walnut leading-snug">
            Free book box nearby
          </h2>
        </header>

        <p className="text-sm text-walnut-muted leading-relaxed">
          Take a book or leave one at a nearby book box. Check the Little Free Library map to find registered boxes near you.
        </p>

        <footer className="mt-auto pt-3 border-t border-border-warm/80 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-walnut-muted">
            Opens littlefreelibrary.org · OpenStreetMap data
          </span>

          <a
            href={LITTLE_FREE_LIBRARY_MAP_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center justify-center rounded-xl bg-sage hover:bg-sage-dark text-paper font-medium px-3.5 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage shrink-0"
          >
            Open Little Free Library map
          </a>
        </footer>
      </div>
    </article>
  )
}
