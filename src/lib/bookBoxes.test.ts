import { describe, expect, it } from 'vitest'
import rawBookBoxCells from '../data/bookBoxCells.json'
import {
  BOOK_BOX_GROUP_ID,
  BOOK_BOX_TAG_ID,
  hasNearbyBookBox,
  shouldShowBookBoxCard,
} from './bookBoxes'
import { getNeighborGrid } from './plusCodes'

describe('bookBoxes', () => {
  it('matches when the user cell itself has a book box', () => {
    const cellSet = new Set(['849V9WPV'])
    expect(hasNearbyBookBox('849V9WPV', cellSet)).toBe(true)
  })

  it('matches when any of the 8 surrounding walking cells has a book box, including across parent borders', () => {
    const edgeCell = '849VCW9X'
    const crossBorderNeighbor = getNeighborGrid(edgeCell, 1).find((c) =>
      c.startsWith('849VCX'),
    )!
    expect(crossBorderNeighbor).toBeDefined()

    const cellSet = new Set([crossBorderNeighbor])
    expect(hasNearbyBookBox(edgeCell, cellSet)).toBe(true)
  })

  it('returns false when a book box is two cells away (outside the 9 walking cells)', () => {
    const center = '849V9WPV'
    const ring1 = new Set(getNeighborGrid(center, 1))
    const ring2Only = getNeighborGrid(center, 2).find((c) => !ring1.has(c))!
    expect(ring2Only).toBeDefined()

    const cellSet = new Set([ring2Only])
    expect(hasNearbyBookBox(center, cellSet)).toBe(false)
  })

  it('returns false for null, undefined, empty, or malformed cells', () => {
    const cellSet = new Set(['849V9WPV'])
    expect(hasNearbyBookBox(null, cellSet)).toBe(false)
    expect(hasNearbyBookBox(undefined, cellSet)).toBe(false)
    expect(hasNearbyBookBox('', cellSet)).toBe(false)
    expect(hasNearbyBookBox('849V9W', cellSet)).toBe(false)
    expect(hasNearbyBookBox('INVALID!', cellSet)).toBe(false)
  })

  it('matches bundled OpenStreetMap cells and excludes faraway cells', () => {
    expect(rawBookBoxCells.length).toBeGreaterThan(0)
    const sampleCell = rawBookBoxCells[0]
    const neighborCell = getNeighborGrid(sampleCell, 1).find((c) => c !== sampleCell)!
    expect(hasNearbyBookBox(sampleCell)).toBe(true)
    expect(hasNearbyBookBox(neighborCell)).toBe(true)
    expect(hasNearbyBookBox('849V2222')).toBe(false)
  })

  it('shows the card only under Everything, Books & Learning, and Books & magazines', () => {
    expect(shouldShowBookBoxCard(false, null, null)).toBe(false)
    expect(shouldShowBookBoxCard(false, BOOK_BOX_GROUP_ID, BOOK_BOX_TAG_ID)).toBe(false)

    expect(shouldShowBookBoxCard(true, null, null)).toBe(true)
    expect(shouldShowBookBoxCard(true, BOOK_BOX_GROUP_ID, null)).toBe(true)
    expect(shouldShowBookBoxCard(true, BOOK_BOX_GROUP_ID, BOOK_BOX_TAG_ID)).toBe(true)

    expect(shouldShowBookBoxCard(true, BOOK_BOX_GROUP_ID, 'music-lessons')).toBe(false)
    expect(shouldShowBookBoxCard(true, 'tools-yard', null)).toBe(false)
    expect(shouldShowBookBoxCard(true, 'tools-yard', 'power-tools')).toBe(false)
  })
})
