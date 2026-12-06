import type { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { formatJoinerNames, parseJoiners } from './joiners'

function mockTimestamp(ms: number): Timestamp {
  return {
    toMillis: () => ms,
  } as unknown as Timestamp
}

describe('joiners helpers', () => {
  it('returns an empty list when joiners is missing or invalid', () => {
    expect(parseJoiners(undefined)).toEqual([])
    expect(parseJoiners(null)).toEqual([])
    expect(parseJoiners([])).toEqual([])
    expect(parseJoiners('invalid')).toEqual([])
    expect(parseJoiners({})).toEqual([])
  })

  it('sorts joiners by joinedAt timestamp, with null timestamps last and uid tie-break', () => {
    const parsed = parseJoiners({
      'uid-z': {
        name: 'Sam',
        avatarSeed: 'cedar-2',
        contactMethod: 'sms',
        contactValue: '555-0102',
        joinedAt: mockTimestamp(2000),
      },
      'uid-pending': {
        name: 'Pat',
        avatarSeed: 'leaf-3',
        contactMethod: 'email',
        contactValue: 'pat@example.com',
        joinedAt: null,
      },
      'uid-b': {
        name: 'Maya',
        avatarSeed: 'sage-4',
        contactMethod: 'google_chat',
        contactValue: 'maya@example.com',
        joinedAt: mockTimestamp(1000),
      },
      'uid-a': {
        name: 'Emily',
        avatarSeed: 'sage-1',
        contactMethod: 'email',
        contactValue: 'emily@example.com',
        joinedAt: mockTimestamp(1000),
      },
      'uid-bad': 'not-an-object',
    })

    expect(parsed.map((j) => j.uid)).toEqual([
      'uid-a',
      'uid-b',
      'uid-z',
      'uid-pending',
    ])
    expect(parsed[0]).toMatchObject({
      uid: 'uid-a',
      name: 'Emily',
      avatarSeed: 'sage-1',
      contactMethod: 'email',
      contactValue: 'emily@example.com',
    })
  })

  it('formats single and multiple joiner names in natural order with (You) suffix', () => {
    const list = parseJoiners({
      'uid-1': {
        name: 'Emily',
        avatarSeed: 'a',
        contactMethod: 'email',
        contactValue: 'e@example.com',
        joinedAt: mockTimestamp(1000),
      },
      'uid-2': {
        name: 'Sam',
        avatarSeed: 'b',
        contactMethod: 'sms',
        contactValue: '555-0100',
        joinedAt: mockTimestamp(2000),
      },
      'uid-3': {
        name: 'Priya',
        avatarSeed: 'c',
        contactMethod: 'messenger',
        contactValue: 'priya',
        joinedAt: mockTimestamp(3000),
      },
    })

    expect(formatJoinerNames([list[0]], 'someone-else')).toBe('Emily')
    expect(formatJoinerNames(list, 'someone-else')).toBe('Emily, Sam, Priya')
    expect(formatJoinerNames(list, 'uid-2')).toBe('Emily, Sam (You), Priya')
  })
})
