import type { ReachBand } from '../types'

/**
 * Pure Open Location Code (Google Maps Plus Code) grid math.
 *
 * Resolution table (at ~37°N, e.g. Mountain View / Sunnyvale):
 * - 6-char cell (e.g. 849VCW):   0.05°   (~5.5 km N-S × ~4.4 km E-W)
 * - 8-char cell (e.g. 849VCW7R): 0.0025° (~275 m N-S × ~220 m E-W)
 *
 * By storing only the 8-char cell (and its 6-char prefix), we never store
 * or expose a neighbor's exact home coordinates.
 */

const OLC_ALPHABET = '23456789CFGHJMPQRVWX'
const BASE = 20

const PAIR_RESOLUTIONS = [20, 1, 0.05, 0.0025] as const

export interface CellBounds {
  south: number
  west: number
  north: number
  east: number
  centerLat: number
  centerLng: number
}

const REACH_BANDS: readonly {
  id: ReachBand
  label: string
  shortLabel: string
}[] = [
  { id: 'walking', label: 'Walking distance', shortLabel: '~0.5 mi' },
  { id: 'nearby', label: 'Few blocks away', shortLabel: '~0.85 mi' },
  { id: 'area', label: 'Same neighborhood', shortLabel: '~3.4 mi' },
  { id: 'wider', label: 'Nearby town', shortLabel: '~10 mi' },
] as const

export function isValidCell8(code: string): boolean {
  return /^[23456789CFGHJMPQRVWX]{8}$/.test(code)
}

/**
 * Normalize user input like "849VCW7R+2X", "849v cw7r+", or "849VCW7R"
 * into a coarse 8-character Plus Code (discarding any sub-block digits after '+').
 */
export function normalizeToCell8(raw: string): string | null {
  const cleaned = raw.toUpperCase().replace(/[\s+]/g, '')
  if (cleaned.length < 8) return null
  const prefix8 = cleaned.slice(0, 8)
  return isValidCell8(prefix8) ? prefix8 : null
}

export function getParentCell6(cell8: string): string {
  return cell8.slice(0, 6)
}

function clampLatitude(lat: number): number {
  return Math.max(-90, Math.min(89.999999, lat))
}

function normalizeLongitude(lng: number): number {
  let normalized = lng
  while (normalized < -180) normalized += 360
  while (normalized >= 180) normalized -= 360
  return normalized
}

function encodeCell(lat: number, lng: number, length: 6 | 8 = 8): string {
  const pairCount = length / 2
  const resolution = PAIR_RESOLUTIONS[pairCount - 1]

  const clampedLat = clampLatitude(lat)
  const normLng = normalizeLongitude(lng)

  // Work in integer grid units at the target resolution to prevent floating-point drift.
  const scale = Math.round(1 / resolution)
  let latVal = Math.floor((clampedLat + 90) * scale + 1e-9)
  let lngVal = Math.floor((normLng + 180) * scale + 1e-9)

  const maxLatVal = 180 * scale - 1
  if (latVal > maxLatVal) latVal = maxLatVal
  if (latVal < 0) latVal = 0

  const maxLngVal = 360 * scale
  lngVal = ((lngVal % maxLngVal) + maxLngVal) % maxLngVal

  const chars: string[] = new Array(length)
  for (let i = pairCount - 1; i >= 0; i--) {
    const lngDigit = lngVal % BASE
    const latDigit = latVal % BASE
    chars[i * 2] = OLC_ALPHABET[latDigit]
    chars[i * 2 + 1] = OLC_ALPHABET[lngDigit]
    latVal = Math.floor(latVal / BASE)
    lngVal = Math.floor(lngVal / BASE)
  }

  return chars.join('')
}

export function encodeCell8(lat: number, lng: number): string {
  return encodeCell(lat, lng, 8)
}

export function encodeCell6(lat: number, lng: number): string {
  return encodeCell(lat, lng, 6)
}

function decodeToGridIndices(code: string): {
  latIdx: number
  lngIdx: number
  pairCount: number
  resolution: number
} {
  const pairCount = code.length / 2
  if (pairCount !== 3 && pairCount !== 4) {
    throw new Error(`Unsupported Plus Code length: ${code}`)
  }

  let latIdx = 0
  let lngIdx = 0
  for (let i = 0; i < pairCount; i++) {
    const latDigit = OLC_ALPHABET.indexOf(code[i * 2])
    const lngDigit = OLC_ALPHABET.indexOf(code[i * 2 + 1])
    if (latDigit < 0 || lngDigit < 0) {
      throw new Error(`Invalid Plus Code character in: ${code}`)
    }
    latIdx = latIdx * BASE + latDigit
    lngIdx = lngIdx * BASE + lngDigit
  }

  return {
    latIdx,
    lngIdx,
    pairCount,
    resolution: PAIR_RESOLUTIONS[pairCount - 1],
  }
}

function encodeFromGridIndices(latIdx: number, lngIdx: number, pairCount: number): string {
  let latVal = latIdx
  let lngVal = lngIdx
  const chars: string[] = new Array(pairCount * 2)
  for (let i = pairCount - 1; i >= 0; i--) {
    chars[i * 2] = OLC_ALPHABET[latVal % BASE]
    chars[i * 2 + 1] = OLC_ALPHABET[lngVal % BASE]
    latVal = Math.floor(latVal / BASE)
    lngVal = Math.floor(lngVal / BASE)
  }
  return chars.join('')
}

export function decodeCellBounds(code: string): CellBounds {
  const { latIdx, lngIdx, resolution } = decodeToGridIndices(code)
  const south = latIdx * resolution - 90
  const west = lngIdx * resolution - 180
  const north = south + resolution
  const east = west + resolution
  return {
    south,
    west,
    north,
    east,
    centerLat: south + resolution / 2,
    centerLng: west + resolution / 2,
  }
}

/**
 * Returns the (2*radius + 1)² neighboring cells around `code`, cleanly crossing
 * parent cell and city boundaries.
 * - radius=1 -> 3×3 (9 cells)
 * - radius=2 -> 5×5 (25 cells, fits within Firestore's 30-item `in` limit)
 */
export function getNeighborGrid(code: string, radius: 1 | 2 = 1): string[] {
  const { latIdx, lngIdx, pairCount, resolution } = decodeToGridIndices(code)
  const scale = Math.round(1 / resolution)
  const maxLatIdx = 180 * scale - 1
  const maxLngCount = 360 * scale

  const results = new Set<string>()
  for (let dLat = -radius; dLat <= radius; dLat++) {
    const nextLat = latIdx + dLat
    if (nextLat < 0 || nextLat > maxLatIdx) continue
    for (let dLng = -radius; dLng <= radius; dLng++) {
      const nextLng = ((lngIdx + dLng) % maxLngCount + maxLngCount) % maxLngCount
      results.add(encodeFromGridIndices(nextLat, nextLng, pairCount))
    }
  }
  return Array.from(results)
}

/**
 * Determine which concentric reach band `postCell8` falls into relative to `userCell8`.
 */
export function getReachBand(userCell8: string, postCell8: string): ReachBand {
  const userIdx = decodeToGridIndices(userCell8)
  const postIdx = decodeToGridIndices(postCell8)
  const scale8 = Math.round(1 / PAIR_RESOLUTIONS[3])
  const maxLng8 = 360 * scale8

  const dLat = Math.abs(userIdx.latIdx - postIdx.latIdx)
  const rawDLng = Math.abs(userIdx.lngIdx - postIdx.lngIdx)
  const dLng = Math.min(rawDLng, maxLng8 - rawDLng)
  const chebyshev8 = Math.max(dLat, dLng)

  if (chebyshev8 <= 1) return 'walking'
  if (chebyshev8 <= 2) return 'nearby'
  if (getParentCell6(userCell8) === getParentCell6(postCell8)) return 'area'
  return 'wider'
}

export function getReachBandMeta(band: ReachBand) {
  return REACH_BANDS.find((b) => b.id === band) ?? REACH_BANDS[3]
}

/**
 * Given a user's cell8 and the available posts in the wider 6-char 3×3 region,
 * choose the tightest reach band that satisfies `minPosts` (auto-expanding when quiet,
 * auto-shrinking as nearby density grows).
 */
export function selectAutoReachBand<T extends { cell8: string }>(
  userCell8: string,
  posts: T[],
  minPosts: number,
): ReachBand {
  const counts: Record<ReachBand, number> = {
    walking: 0,
    nearby: 0,
    area: 0,
    wider: 0,
  }

  for (const post of posts) {
    if (!isValidCell8(post.cell8)) continue
    const band = getReachBand(userCell8, post.cell8)
    counts[band] += 1
  }

  const cumulativeWalking = counts.walking
  if (cumulativeWalking >= minPosts) return 'walking'

  const cumulativeNearby = cumulativeWalking + counts.nearby
  if (cumulativeNearby >= minPosts) return 'nearby'

  const cumulativeArea = cumulativeNearby + counts.area
  if (cumulativeArea >= minPosts) return 'area'

  return 'wider'
}

const BAND_ORDER: Record<ReachBand, number> = {
  walking: 0,
  nearby: 1,
  area: 2,
  wider: 3,
}

export function isWithinReachBand(postBand: ReachBand, maxBand: ReachBand): boolean {
  return BAND_ORDER[postBand] <= BAND_ORDER[maxBand]
}
