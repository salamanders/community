/**
 * Deterministic botanical/geometric avatar generator.
 * Intentionally avoids face photos to reduce visual unconscious bias while
 * still giving every neighbor a warm, recognizable, human mark.
 */

export interface AvatarPalette {
  bg: string
  primary: string
  secondary: string
  accent: string
}

const PALETTES: readonly AvatarPalette[] = [
  { bg: '#E8EFE7', primary: '#3D5A45', secondary: '#7B9E82', accent: '#C2674A' },
  { bg: '#F7E7DD', primary: '#B3583B', secondary: '#DE9B7E', accent: '#3D5A45' },
  { bg: '#F4ECDA', primary: '#9C7329', secondary: '#D4B06A', accent: '#4A6B5C' },
  { bg: '#E4ECEC', primary: '#3C6268', secondary: '#7FA3A8', accent: '#C2674A' },
  { bg: '#EFE7EC', primary: '#6E4C5E', secondary: '#A88295', accent: '#C48A3B' },
  { bg: '#EAECE0', primary: '#566435', secondary: '#92A16C', accent: '#C2674A' },
]

export type AvatarMotif = 'leaf' | 'sunburst' | 'arch' | 'clover' | 'lantern' | 'hills'

const MOTIFS: readonly AvatarMotif[] = [
  'leaf',
  'sunburst',
  'arch',
  'clover',
  'lantern',
  'hills',
]

function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function getAvatarSpec(seed: string): {
  palette: AvatarPalette
  motif: AvatarMotif
} {
  const h = hashString(seed || 'neighbor')
  const palette = PALETTES[h % PALETTES.length]
  const motif = MOTIFS[(h >>> 4) % MOTIFS.length]
  return { palette, motif }
}

export function generateRandomAvatarSeed(): string {
  const words = ['sage', 'cedar', 'citrus', 'clover', 'terracotta', 'fig', 'oak', 'marigold', 'moss', 'linen']
  const w = words[Math.floor(Math.random() * words.length)]
  const n = Math.floor(1000 + Math.random() * 9000)
  return `${w}-${n}`
}
