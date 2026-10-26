/**
 * What the reader actually renders for an overlaid original-language word.
 *
 * The reader itself is a client component with effects and fetches, so the
 * markup contract lives in `ReaderPersonalGlosses`, which is presentational and
 * is rendered under the verse text. These assertions are the reader-visible
 * half of the promise: a personal gloss says so, and a suppression is shown as
 * the word plus a marker — never as the core sense it hid.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReaderPersonalGlosses } from '@/components/personal-lexicon/reader-personal-glosses'

const CORE_DEFINITION = 'word, speech, divine utterance, reason'
const PERSONAL_GLOSS = 'the Word (my note)'

function word(overrides: Record<string, unknown> = {}) {
  return {
    form: 'λόγος',
    transliteration: 'logos',
    strongsNumber: 'G3056',
    language: 'greek' as const,
    gloss: PERSONAL_GLOSS,
    layer: 'personal' as const,
    suppressedCoreGlosses: [] as string[],
    ...overrides,
  }
}

function render(words: unknown): string {
  return renderToStaticMarkup(
    createElement(ReaderPersonalGlosses, { words: words as never }),
  )
}

describe('ReaderPersonalGlosses', () => {
  it('shows the personal gloss verbatim with the Your gloss badge', () => {
    const html = render([word()])

    expect(html).toContain('λόγος')
    expect(html).toContain('/logos/')
    expect(html).toContain(PERSONAL_GLOSS)
    expect(html).toContain('Your gloss')
    expect(html).toContain('aria-label="Gloss source: Your gloss')
    // The core lexicon is not merged into the personal line.
    expect(html).not.toContain(CORE_DEFINITION)
  })

  it('renders a suppressed sense as the word plus a hidden-by-you marker only', () => {
    const html = render([
      word({
        gloss: '',
        layer: 'suppression',
        suppressedCoreGlosses: [CORE_DEFINITION],
      }),
    ])

    // The word is still named, so the reader knows what was hidden.
    expect(html).toContain('λόγος')
    // The marker says it was hidden; the visible gloss text is absent.
    expect(html).toContain('Hidden by you (1)')
    expect(html).not.toContain('data-personal-gloss=""')
    // The core sense only survives inside the badge's explanation, never as
    // the display text.
    expect(html).toContain('You hid 1 core sense')
  })

  it('renders nothing for an anonymous reader or an unaffected word list', () => {
    expect(render(undefined)).toBe('')
    expect(render([])).toBe('')
  })
})
