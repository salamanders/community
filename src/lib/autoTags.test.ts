import { describe, expect, it } from 'vitest'
import {
  getGroupLabel,
  getTagGroupId,
  getTagLabel,
  inferTopicTags,
  isValidTagId,
  TAG_GROUPS,
  TOPIC_TAGS,
} from './autoTags'

describe('autoTags 8-group / 48-tag hierarchy', () => {
  it('defines 8 groups and 48 valid tags', () => {
    expect(TAG_GROUPS).toHaveLength(8)
    expect(TOPIC_TAGS).toHaveLength(48)
    for (const tag of TOPIC_TAGS) {
      expect(getGroupLabel(tag.groupId)).not.toBe(tag.groupId)
    }
  })

  it('auto-tags a crochet tutorial offer cleanly', () => {
    const tags = inferTopicTags(
      'Offer crochet tutorial for beginners',
      'Happy to teach basic stitches and yarn selection.',
      'offer',
    )
    expect(tags).toContain('crochet-knitting')
    expect(tags).toContain('tutorials-classes')
    expect(getTagGroupId('crochet-knitting')).toBe('crafts-sewing')
  })

  it('auto-tags a malware removal request cleanly', () => {
    const tags = inferTopicTags(
      'Need help removing malware from my laptop',
      'Seeing strange popups when opening my browser.',
      'ask',
    )
    expect(tags).toEqual(['malware-removal'])
    expect(getTagGroupId('malware-removal')).toBe('computers-tech')
  })

  it('auto-tags garden tools, sourdough starter, and cordless drills cleanly', () => {
    expect(
      inferTopicTags('Garden pruning shears and rake', 'Clean yard tools to lend.'),
    ).toEqual(['garden-tools'])
    expect(
      inferTopicTags('Active sourdough starter jars', 'Fed daily.'),
    ).toContain('sourdough-baking')
    expect(
      inferTopicTags('18V cordless drill + bit set', 'Charged battery included.'),
    ).toEqual(['power-tools'])
    expect(
      inferTopicTags('Used electric chainsaw', 'Works fine, needs bar oil.', 'lend'),
    ).toEqual(['power-tools'])
  })

  it('auto-tags computer wipe and tech help under Computers & Tech', () => {
    const wipeTags = inferTopicTags(
      'Computer Wipe before donation',
      'Happy to help erase old personal data before you donate a computer.',
      'offer',
    )
    expect(wipeTags).toEqual(['malware-removal'])
    expect(getTagGroupId(wipeTags[0])).toBe('computers-tech')

    const routerTags = inferTopicTags(
      'Wi-Fi router setup help',
      'Need a bit of help getting my home router working.',
      'ask',
    )
    expect(routerTags).toEqual(['wifi-internet'])
  })

  it('does not force unmatched offers into Books, Music & Learning', () => {
    const tags = inferTopicTags(
      'Happy to help out on Saturday',
      'Let me know if you need an extra hand.',
      'offer',
    )
    expect(tags).toEqual([])
  })

  it('caps auto-tags at 2 and returns plain labels', () => {
    const tags = inferTopicTags(
      'Garden drill crochet malware sourdough tutorial',
      'Multiple topics in one sentence.',
    )
    expect(tags.length).toBeLessThanOrEqual(2)
    expect(tags.every(isValidTagId)).toBe(true)
    expect(getTagLabel('malware-removal')).toBe('Computer help & safety')
  })
})
