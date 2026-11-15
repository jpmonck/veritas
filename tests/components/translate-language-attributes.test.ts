/**
 * The /translate page names its languages on the text nodes themselves.
 *
 * A Latin-to-French machine card is French inside an English-language document.
 * Without `lang`, assistive technology reads it with the page's voice. The
 * published edition already carried the edition's tag; the machine body did
 * not, and this test renders the real component to keep both honest.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TranslateLayersView } from '@/components/translate-layers-view'
import type { TranslateViewPayload } from '@/lib/services/translate-view'

const t = (key: string, fallback?: string) => fallback ?? key

function render(payload: TranslateViewPayload): string {
  return renderToStaticMarkup(createElement(TranslateLayersView, { payload, t }))
}

function payload(overrides: Partial<TranslateViewPayload['layers']> = {}): TranslateViewPayload {
  return {
    reference: 'Psalms 23:1',
    target: {
      language: 'fr',
      nativeLabel: 'Français',
      englishLabel: 'French',
      editionCode: null,
    },
    versification: {
      edition: 'VUL',
      englishChapter: 23,
      sourceChapters: [22],
      sourceLabel: '22',
      renumbered: true,
      complete: true,
      missing: [],
    },
    diagnostics: {
      readVersion: 'VUL',
      machineLatencyMs: 12,
      machineModel: 'deepseek-chat',
      machineProvider: 'deepseek',
      publishedServed: false,
    },
    layers: {
      reference: 'Psalms 23:1',
      source: {
        language: 'latin',
        label: 'Latin (Clementine Vulgate)',
        detection: 'vulgate',
        tokens: [],
        runningText: 'Dominus regit me',
        coverageComplete: true,
        glosses: { attested: 0, total: 0, missing: 0 },
        text: 'Dominus regit me',
      },
      published: null,
      machine: {
        status: 'available',
        line: {
          text: 'Le Seigneur me fait paître.',
          label: 'MACHINE-GENERATED — this is not a published edition',
          provider: 'deepseek',
          model: 'deepseek-chat',
          cached: false,
        },
      },
      links: { lexicon: [], wordStudy: '/word-study?reference=Psalms%2023:1' },
      ...overrides,
    },
  }
}

describe('translate text nodes carry their own language', () => {
  it('tags the machine rendering with the target language, not the page language', () => {
    const html = render(payload())
    expect(html).toContain('data-testid="machine-rendering"')
    expect(html).toMatch(/<p[^>]*lang="fr"[^>]*dir="ltr"[^>]*>Le Seigneur me fait paître\.<\/p>/)
  })

  it('tags the published edition with its own edition language', () => {
    const html = render(
      payload({
        machine: { status: 'not-needed', reason: 'a published edition serves this verse' },
        published: {
          code: 'DRA',
          name: 'Douay-Rheims 1899 American Edition',
          language: 'en',
          text: 'The Lord ruleth me: and I shall want nothing.',
          attribution: 'public domain',
          notice: null,
          servedCode: 'DRA',
          vulgateBased: true,
        },
      }),
    )
    expect(html).toMatch(/lang="en"/)
    expect(html).toContain('The Lord ruleth me')
    // The machine card is absent when a published edition serves the verse.
    expect(html).not.toContain('data-testid="machine-rendering"')
  })

  it('discloses the Vulgate numbering beside the English reference', () => {
    const html = render(payload())
    expect(html).toContain('The Latin Vulgate cites this psalm as 22')
    expect(html).toContain('Psalms 23:1')
  })

  it('does not add the numbering note when the psalm number is unchanged', () => {
    const base = payload()
    const html = render({
      ...base,
      versification: {
        edition: 'VUL',
        englishChapter: 1,
        sourceChapters: [1],
        sourceLabel: '1',
        renumbered: false,
        complete: true,
        missing: [],
      },
    })
    expect(html).not.toContain('The Latin Vulgate cites this psalm')
  })
})
