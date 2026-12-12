import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import SermonGeneratorGuide from '@/app/docs/sermon-generator-guide/page'
import { SERMON_AUDIENCES, SERMON_STYLES } from '@/lib/sermon/options'

/**
 * The public sermon guide must document the form the reader actually gets.
 *
 * Before 2026-12-13 its Customization panel listed two controls that have never
 * existed (a denominational context and a language picker), named an audience
 * (`multicultural`) that is not an option, omitted `children`, and never
 * mentioned the personal-anecdote textarea or the audio switch. The form's
 * controls are `components/sermon-generator.tsx`; the accepted values are
 * `lib/sermon/options.ts` and the route schema built from it.
 *
 * The audience bullet is derived from `SERMON_AUDIENCES` in the page, so this
 * renders the page and compares the *rendered* list — a hard-coded list that
 * drops or adds a label fails here even though the source still compiles. The
 * style cards carry per-style prose that a plain `.map` would flatten, so those
 * stay as prose and this pins their headings to `SERMON_STYLES` instead.
 *
 * The negative assertions are deliberately narrow. "Language" appears
 * legitimately in "original-language word studies", which is real output, so
 * only the fabricated control spellings are refused.
 */
const GUIDE = 'app/docs/sermon-generator-guide/page.tsx'

function source(file: string): string {
  return readFileSync(join(process.cwd(), file), 'utf8')
}

const rendered = renderToStaticMarkup(createElement(SermonGeneratorGuide))

describe('the sermon guide documents only controls that exist', () => {
  it('lists every audience label, exactly', () => {
    const match = rendered.match(/<strong>Audience:<\/strong>([^<]*)<\/li>/)
    expect(match, 'the Customization panel has no Audience bullet').not.toBeNull()
    const labels = match![1]
      .split(',')
      .map((label) => label.trim())
      .filter(Boolean)
    expect(labels, 'derive this list from SERMON_AUDIENCES').toEqual(
      SERMON_AUDIENCES.map((option) => option.label),
    )
  })

  it('derives the audience bullet from the shared module', () => {
    expect(source(GUIDE), 'derive this list from SERMON_AUDIENCES').toContain(
      'SERMON_AUDIENCES.map((option) => option.label)',
    )
  })

  it('names no control that does not exist', () => {
    const text = source(GUIDE)
    for (const fabricated of [
      'Denominational Context',
      'Multiple language options',
      '<strong>Language:</strong>',
      'multicultural',
      'Multicultural',
    ]) {
      expect(
        text,
        `${GUIDE} documents a control the form does not have: ${fabricated}`,
      ).not.toContain(fabricated)
    }
  })

  it('documents the personal-anecdote and audio controls', () => {
    // Real form controls (`personalAnecdotes`, `generateVoice`) that the guide
    // omitted until the 2026-12-13 correction.
    expect(rendered).toContain('Personal Anecdotes')
    expect(rendered).toContain('Generate Audio')
  })

  it('keeps the style cards matched to SERMON_STYLES', () => {
    const start = rendered.indexOf('Sermon Styles Available')
    const end = rendered.indexOf('Customization Options')
    expect(start).toBeGreaterThan(-1)
    expect(end).toBeGreaterThan(start)
    const headings = [
      ...rendered.slice(start, end).matchAll(/<h5[^>]*>([^<]+)<\/h5>/g),
    ].map((match) => match[1])
    expect(headings, 'derive this list from SERMON_STYLES').toEqual(
      SERMON_STYLES.map((option) => option.label),
    )
  })
})

/**
 * The same guide also described output formats and planning features the
 * generator does not have: a Word document, a slide deck, a bulletin insert, a
 * sermon-series planner, reusable templates, saved settings, batch generation,
 * an illustration database and community feedback. `components/sermon-generator.tsx`
 * reads the response, renders it, and copies the manuscript with
 * `navigator.clipboard.writeText`; it mints audio through `/api/voice/generate`
 * when `generateVoice` is on. There is no download, export endpoint, series
 * feature or template store. These assertions keep the fabricated claims from
 * returning, and pin the real output the page now names.
 */
describe('the sermon guide promises only output the generator produces', () => {
  it('keeps the removed capabilities removed', () => {
    const lower = source(GUIDE).toLowerCase()
    for (const fabricated of [
      'slide deck',
      'bulletin insert',
      'powerpoint',
      'word document',
      'templates for recurring',
      'save favorite customization',
      'batch generate',
      'illustration database',
      'sermon series planning',
      'plan a sermon series',
      'get feedback from the community',
    ]) {
      expect(
        lower,
        `${GUIDE} describes a capability the product does not have: ${fabricated}`,
      ).not.toContain(fabricated)
    }
  })

  it('names the real output instead', () => {
    // The response carries `sermonManuscript`, `outline`,
    // `congregationalHandout` and `discussionGuide`; audio is minted only when
    // `generateVoice` is on.
    expect(rendered, 'describe the real output').toContain('Congregational Handout')
    expect(rendered, 'describe the real output').toContain('Discussion Guide')
    expect(rendered, 'describe the real output').toContain('Generate Audio')
    expect(rendered, 'mention the optional audio narration').toContain('narrated')
  })

  it('does not promise export formats in the heading', () => {
    expect(
      rendered,
      'retitle the section to what the product does, not export formats',
    ).not.toContain('Export and Delivery Options')
  })
})
