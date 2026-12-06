import { describe, expect, it } from 'vitest'
import {
  decodeCellBounds,
  encodeCell6,
  encodeCell8,
  getNeighborGrid,
  getParentCell6,
  getReachBand,
  isValidCell8,
  normalizeToCell8,
  selectAutoReachBand,
} from './plusCodes'

describe('Plus Code engine', () => {
  it('encodes known Mountain View coordinates accurately', () => {
    // Googleplex: 37.4220, -122.0841 -> 849VCWC8 (standard Google Plus Code)
    const cell8 = encodeCell8(37.422, -122.0841)
    expect(cell8).toBe('849VCWC8')
    expect(encodeCell6(37.422, -122.0841)).toBe('849VCW')
    expect(getParentCell6(cell8)).toBe('849VCW')
  })

  it('normalizes full Plus Codes by stripping sub-block precision', () => {
    expect(normalizeToCell8('849VCWC8+9R')).toBe('849VCWC8')
    expect(normalizeToCell8('849v cwc8+')).toBe('849VCWC8')
    expect(normalizeToCell8('849VCWC8')).toBe('849VCWC8')
    expect(normalizeToCell8('849VCW')).toBeNull()
    expect(normalizeToCell8('INVALID!')).toBeNull()
    expect(isValidCell8('849VCWC8')).toBe(true)
  })

  it('round-trips cell centers back into the same 8-char cell', () => {
    const cell = encodeCell8(37.3861, -122.0558)
    const bounds = decodeCellBounds(cell)
    expect(encodeCell8(bounds.centerLat, bounds.centerLng)).toBe(cell)
    expect(bounds.north - bounds.south).toBeCloseTo(0.0025, 6)
    expect(bounds.east - bounds.west).toBeCloseTo(0.0025, 6)
  })

  it('generates 9 cells for 3x3 and 25 cells for 5x5 across parent boundaries', () => {
    // Cell ending in 'X' forces digit carryover into the next 6-char parent cell.
    const edgeCell = '849VCW9X'
    const grid3 = getNeighborGrid(edgeCell, 1)
    const grid5 = getNeighborGrid(edgeCell, 2)

    expect(grid3).toHaveLength(9)
    expect(grid5).toHaveLength(25)
    expect(grid3).toContain(edgeCell)
    // Neighbor to the east crosses from 849VCW** into 849VCX**
    expect(grid3.some((c) => c.startsWith('849VCX'))).toBe(true)
  })

  it('classifies concentric reach bands correctly', () => {
    const southMV = encodeCell8(37.3861, -122.0558) // 849V9W**
    const rightNextDoor = getNeighborGrid(southMV, 1).find((c) => c !== southMV)!
    const twoRingsOut = getNeighborGrid(southMV, 2).find(
      (c) => !getNeighborGrid(southMV, 1).includes(c),
    )!
    const sameCity6 = encodeCell8(37.365, -122.075) // same 849V9W parent cell
    const widerSunnyvale = encodeCell8(37.3688, -122.015) // neighboring 849V9X parent cell

    expect(getReachBand(southMV, southMV)).toBe('walking')
    expect(getReachBand(southMV, rightNextDoor)).toBe('walking')
    expect(getReachBand(southMV, twoRingsOut)).toBe('nearby')
    expect(getReachBand(southMV, sameCity6)).toBe('area')
    expect(getReachBand(southMV, widerSunnyvale)).toBe('wider')
  })

  it('auto-expands when quiet and auto-shrinks when walking distance is busy', () => {
    const center = encodeCell8(37.3861, -122.0558)
    const nearCell = getNeighborGrid(center, 2).find(
      (c) => !getNeighborGrid(center, 1).includes(c),
    )!
    const areaCell = encodeCell8(37.365, -122.075)
    const widerCell = encodeCell8(37.3688, -122.015)

    // Sparse: expands all the way to wider
    expect(selectAutoReachBand(center, [{ cell8: widerCell }], 3)).toBe('wider')

    // Enough in area: stops at area
    expect(
      selectAutoReachBand(
        center,
        [{ cell8: center }, { cell8: nearCell }, { cell8: areaCell }],
        3,
      ),
    ).toBe('area')

    // Enough in walking: auto-shrinks to walking
    expect(
      selectAutoReachBand(
        center,
        [{ cell8: center }, { cell8: center }, { cell8: center }, { cell8: widerCell }],
        3,
      ),
    ).toBe('walking')
  })
})
