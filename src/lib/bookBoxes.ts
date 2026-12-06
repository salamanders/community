import rawBookBoxCells from '../data/bookBoxCells.json'
import { getNeighborGrid, isValidCell8 } from './plusCodes'

export const LITTLE_FREE_LIBRARY_MAP_URL = 'https://littlefreelibrary.org/map/'
export const BOOK_BOX_GROUP_ID = 'books-learning'
export const BOOK_BOX_TAG_ID = 'books-magazines'

const BOOK_BOX_CELL_SET: ReadonlySet<string> = new Set(
  rawBookBoxCells.filter(isValidCell8),
)

export function hasNearbyBookBox(
  userCell8: string | null | undefined,
  cellSet: ReadonlySet<string> = BOOK_BOX_CELL_SET,
): boolean {
  if (!userCell8 || !isValidCell8(userCell8)) return false
  return getNeighborGrid(userCell8, 1).some((cell) => cellSet.has(cell))
}

export function shouldShowBookBoxCard(
  hasBookBox: boolean,
  groupFilter: string | null,
  tagFilter: string | null,
): boolean {
  if (!hasBookBox) return false
  if (!groupFilter && !tagFilter) return true
  if (tagFilter) return tagFilter === BOOK_BOX_TAG_ID
  return groupFilter === BOOK_BOX_GROUP_ID
}
