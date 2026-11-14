import { describe, expect, it } from 'vitest'
import {
  WORD_MEANING_GAP_PX,
  WORD_MEANING_MARGIN_PX,
  anchorOutOfView,
  placeWordMeaning,
  wordMeaningAnchorId,
} from '@/lib/bible/word-meaning-position'

/**
 * The popover's placement rules.
 *
 * These pin the three decisions the surface depends on: it sits just under the
 * token (never over the word that follows on that line), it flips above when
 * the space below cannot hold it, and it clamps into the viewport at both
 * horizontal edges. The numbers are viewport pixels, as measured from
 * `getBoundingClientRect`.
 */

const viewport = { width: 1200, height: 800 }
const card = { width: 420, height: 160 }

/** A token in the middle of the line, in the middle of the screen. */
const anchor = { top: 400, left: 600, width: 60, height: 20 }

describe('below the token by default', () => {
  it('starts one gap under the token, centred on it', () => {
    const placement = placeWordMeaning({ anchor, card, viewport })

    expect(placement.side).toBe('below')
    expect(placement.top).toBe(anchor.top + anchor.height + WORD_MEANING_GAP_PX)
    expect(placement.left).toBe(600 + 30 - 210)
    expect(placement.width).toBe(420)
    expect(placement.maxHeight).toBe(160)
  })

  it('never overlaps the token line, which is what protects the next word', () => {
    // On an RTL line the next word is to the LEFT of the token, at the same
    // vertical band. Below-the-line anchoring plus the gap is what keeps the
    // card clear of it, so the gap must stay positive.
    const placement = placeWordMeaning({ anchor, card, viewport })
    expect(placement.top).toBeGreaterThanOrEqual(anchor.top + anchor.height)
    expect(WORD_MEANING_GAP_PX).toBeGreaterThan(0)
  })
})

describe('flipping above', () => {
  it('flips when the card cannot fit below', () => {
    // 90px left under the token: not enough for a 160px card, plenty above.
    const low = { top: 700, left: 600, width: 60, height: 20 }
    const placement = placeWordMeaning({ anchor: low, card, viewport })

    expect(placement.side).toBe('above')
    expect(placement.top).toBe(low.top - WORD_MEANING_GAP_PX - card.height)
    expect(placement.maxHeight).toBe(160)
  })

  it('stays below while it still fits', () => {
    const placement = placeWordMeaning({ anchor, card, viewport })
    expect(placement.side).toBe('below')
  })

  it('chooses the roomier side when neither fits, and reports the visible height', () => {
    const short = { width: 1200, height: 300 }
    const tallCard = { width: 420, height: 400 }
    // 158px below the token, 98px above: below wins even though it cannot hold
    // the whole card.
    const placement = placeWordMeaning({
      anchor: { top: 120, left: 600, width: 60, height: 20 },
      card: tallCard,
      viewport: short,
    })

    expect(placement.side).toBe('below')
    expect(placement.maxHeight).toBe(138)
    expect(placement.top).toBe(150)
    expect(placement.top + placement.maxHeight).toBeLessThanOrEqual(
      short.height - WORD_MEANING_MARGIN_PX,
    )
  })

  it('clamps the top edge inside the viewport when the card is taller than the room above', () => {
    // Low token: 58px below, 278px above, 350px card — above wins and is then
    // pinned to the top margin rather than starting off-screen.
    const placement = placeWordMeaning({
      anchor: { top: 300, left: 600, width: 60, height: 20 },
      card: { width: 420, height: 350 },
      viewport: { width: 1200, height: 400 },
    })

    expect(placement.side).toBe('above')
    expect(placement.top).toBe(WORD_MEANING_MARGIN_PX)
    expect(placement.maxHeight).toBe(278)
    expect(placement.top + placement.maxHeight).toBeLessThanOrEqual(
      400 - WORD_MEANING_MARGIN_PX,
    )
  })
})

describe('horizontal clamping', () => {
  it('keeps the card inside the left edge', () => {
    // A Greek token at the very start of an LTR line.
    const placement = placeWordMeaning({
      anchor: { top: 400, left: 2, width: 40, height: 20 },
      card,
      viewport,
    })

    expect(placement.left).toBe(WORD_MEANING_MARGIN_PX)
    expect(placement.left + placement.width).toBeLessThan(viewport.width)
  })

  it('keeps the card inside the right edge for a token at the end of an RTL line', () => {
    // A Hebrew token at the far right of the verse: centring it would push the
    // card past the scrollbar.
    const placement = placeWordMeaning({
      anchor: { top: 400, left: 1150, width: 40, height: 20 },
      card,
      viewport,
    })

    expect(placement.left).toBe(viewport.width - WORD_MEANING_MARGIN_PX - placement.width)
    expect(placement.left).toBeGreaterThanOrEqual(WORD_MEANING_MARGIN_PX)
    expect(placement.left + placement.width).toBe(viewport.width - WORD_MEANING_MARGIN_PX)
  })

  it('shrinks the card to the viewport instead of forcing horizontal scroll on a narrow screen', () => {
    const narrow = { width: 360, height: 800 }
    const placement = placeWordMeaning({
      anchor: { top: 400, left: 170, width: 40, height: 20 },
      card,
      viewport: narrow,
    })

    expect(placement.width).toBe(narrow.width - WORD_MEANING_MARGIN_PX * 2)
    expect(placement.left).toBe(WORD_MEANING_MARGIN_PX)
    expect(placement.left + placement.width).toBeLessThanOrEqual(
      narrow.width - WORD_MEANING_MARGIN_PX,
    )
  })

  it('never returns a negative width when the viewport is smaller than twice the margin', () => {
    const placement = placeWordMeaning({
      anchor,
      card,
      viewport: { width: 20, height: 800 },
    })
    expect(placement.width).toBe(0)
    expect(placement.left).toBe(WORD_MEANING_MARGIN_PX)
  })
})

describe('the anchor leaving its viewport', () => {
  const clip = { top: 100, bottom: 700, left: 0, right: 1200 }

  it('keeps a token visible inside the verse viewport', () => {
    expect(anchorOutOfView({ top: 400, left: 600, width: 60, height: 20 }, clip)).toBe(false)
  })

  it('reports a token scrolled above the verse viewport', () => {
    expect(anchorOutOfView({ top: 40, left: 600, width: 60, height: 20 }, clip)).toBe(true)
  })

  it('reports a token scrolled below the verse viewport', () => {
    expect(anchorOutOfView({ top: 720, left: 600, width: 60, height: 20 }, clip)).toBe(true)
  })

  it('reports a token panned out horizontally', () => {
    expect(anchorOutOfView({ top: 400, left: -80, width: 60, height: 20 }, clip)).toBe(true)
  })
})

describe('anchor identity', () => {
  it('distinguishes the same word position across verses', () => {
    expect(wordMeaningAnchorId('Genesis 1:1', 3)).toBe('Genesis 1:1:3')
    expect(wordMeaningAnchorId('Genesis 1:2', 3)).not.toBe(wordMeaningAnchorId('Genesis 1:1', 3))
  })
})
