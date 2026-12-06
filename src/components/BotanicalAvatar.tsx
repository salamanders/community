import { getAvatarSpec } from '../lib/avatar'

interface BotanicalAvatarProps {
  seed: string
  name?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
}

export function BotanicalAvatar({
  seed,
  name,
  size = 'md',
  className = '',
}: BotanicalAvatarProps) {
  const { palette, motif } = getAvatarSpec(seed)

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full overflow-hidden ring-1 ring-black/8 ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: palette.bg }}
      role="img"
      aria-label={name ? `${name}'s botanical avatar` : 'Neighbor avatar'}
    >
      <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
        <rect width="40" height="40" fill={palette.bg} />
        {motif === 'leaf' && (
          <g>
            <path
              d="M11 29C11 17 19 10 29 10C29 21 22 29 11 29Z"
              fill={palette.primary}
            />
            <path
              d="M12 28C17 23 22 18 28 12"
              stroke={palette.bg}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="13" cy="14" r="3" fill={palette.accent} />
          </g>
        )}
        {motif === 'sunburst' && (
          <g>
            <circle cx="20" cy="20" r="9" fill={palette.secondary} />
            <circle cx="20" cy="20" r="5" fill={palette.primary} />
            <g stroke={palette.accent} strokeWidth="2" strokeLinecap="round">
              <line x1="20" y1="6" x2="20" y2="9" />
              <line x1="20" y1="31" x2="20" y2="34" />
              <line x1="6" y1="20" x2="9" y2="20" />
              <line x1="31" y1="20" x2="34" y2="20" />
            </g>
          </g>
        )}
        {motif === 'arch' && (
          <g>
            <path d="M10 31V19C10 13.5 14.5 9 20 9C25.5 9 30 13.5 30 19V31H10Z" fill={palette.secondary} />
            <path d="M15 31V21C15 18.2 17.2 16 20 16C22.8 16 25 18.2 25 21V31H15Z" fill={palette.primary} />
            <circle cx="20" cy="12.5" r="2" fill={palette.accent} />
          </g>
        )}
        {motif === 'clover' && (
          <g>
            <circle cx="16" cy="16" r="5.5" fill={palette.primary} />
            <circle cx="24" cy="16" r="5.5" fill={palette.secondary} />
            <circle cx="16" cy="24" r="5.5" fill={palette.secondary} />
            <circle cx="24" cy="24" r="5.5" fill={palette.primary} />
            <circle cx="20" cy="20" r="3" fill={palette.accent} />
          </g>
        )}
        {motif === 'lantern' && (
          <g>
            <path d="M14 13H26L28 26H12L14 13Z" fill={palette.primary} />
            <rect x="16" y="16" width="8" height="7" rx="2" fill={palette.bg} />
            <circle cx="20" cy="19.5" r="2.2" fill={palette.accent} />
            <line x1="20" y1="8" x2="20" y2="13" stroke={palette.primary} strokeWidth="2" strokeLinecap="round" />
            <line x1="14" y1="29" x2="26" y2="29" stroke={palette.secondary} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {motif === 'hills' && (
          <g>
            <circle cx="27" cy="13" r="4" fill={palette.accent} />
            <path d="M4 33C9 22 16 19 23 25C28 29 33 27 38 22V36H4V33Z" fill={palette.secondary} />
            <path d="M2 35C10 26 19 25 29 31C33 33 36 33 40 31V38H2V35Z" fill={palette.primary} />
          </g>
        )}
      </svg>
    </span>
  )
}
