/**
 * The `lang` pass on the lexicon has one mapping and one run splitter. These
 * tests pin both, because the failure they prevent is silent: a screen reader
 * falls back to the document voice, which is English, and reads `λόγος` as
 * letters rather than as a Greek word.
 *
 * The render assertions also pin the *shape* of the markup: only original-
 * language runs may gain an element, so an English or Spanish gloss renders
 * exactly the text it did before this pass.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { OriginalLanguageText } from '@/components/original-language'
import {
  hasOriginalScript,
  scriptProps,
  scriptRuns,
  scriptTag,
} from '@/lib/script-language'

describe('scriptTag', () => {
  it('maps the corpus language names to BCP 47 tags', () => {
    expect(scriptTag('hebrew')).toEqual({ lang: 'he', dir: 'rtl' })
    expect(scriptTag('aramaic')).toEqual({ lang: 'arc', dir: 'rtl' })
    expect(scriptTag('greek')).toEqual({ lang: 'grc', dir: 'ltr' })
    expect(scriptTag('latin')).toEqual({ lang: 'la', dir: 'ltr' })
  })

  it('ignores case and surrounding whitespace', () => {
    expect(scriptTag(' Hebrew ')).toEqual({ lang: 'he', dir: 'rtl' })
    expect(scriptTag('ARAMAIC')).toEqual({ lang: 'arc', dir: 'rtl' })
  })

  it('refuses to guess a tag for anything else', () => {
    expect(scriptTag(undefined)).toBeUndefined()
    expect(scriptTag(null)).toBeUndefined()
    expect(scriptTag('')).toBeUndefined()
    expect(scriptTag('english')).toBeUndefined()
    expect(scriptTag('he')).toBeUndefined()
    // A prototype key must not be mistaken for a language.
    expect(scriptTag('toString')).toBeUndefined()
  })
})

describe('scriptProps', () => {
  it('tags without claiming a direction for inline runs', () => {
    expect(scriptProps('greek')).toEqual({ lang: 'grc' })
    expect(scriptProps('hebrew')).toEqual({ lang: 'he' })
  })

  it('adds the direction only for a run displayed on its own', () => {
    expect(scriptProps('hebrew', { direction: true })).toEqual({ lang: 'he', dir: 'rtl' })
    expect(scriptProps('greek', { direction: true })).toEqual({ lang: 'grc', dir: 'ltr' })
  })

  it('returns no props for an unknown language, so callers never branch', () => {
    expect(scriptProps(undefined)).toEqual({})
    expect(scriptProps('english', { direction: true })).toEqual({})
  })
})

describe('scriptRuns', () => {
  it('keeps one phrase in one run, including the spaces between its words', () => {
    expect(scriptRuns('Ἐν ἀρχῇ')).toEqual([{ text: 'Ἐν ἀρχῇ', tag: { lang: 'grc', dir: 'ltr' } }])
  })

  it('leaves English outside the run', () => {
    const runs = scriptRuns('the word λόγος means')
    expect(runs.map((run) => run.text)).toEqual(['the word ', 'λόγος', ' means'])
    expect(runs.map((run) => run.tag?.lang)).toEqual([undefined, 'grc', undefined])
  })

  it('splits adjacent scripts and keeps the separating space plain', () => {
    const runs = scriptRuns('λόγος דָּבָר')
    expect(runs.map((run) => run.text)).toEqual(['λόγος', ' ', 'דָּבָר'])
    expect(runs.map((run) => run.tag?.lang)).toEqual(['grc', undefined, 'he'])
  })

  it('keeps an inherited combining mark with the run it modifies', () => {
    // A decomposed Greek accent (U+0301) is Script=Inherited, not Greek.
    expect(scriptRuns('λο\u0301γος')).toEqual([
      { text: 'λο\u0301γος', tag: { lang: 'grc', dir: 'ltr' } },
    ])
    // Hebrew points are inside the Hebrew block already.
    expect(scriptRuns('דָּבָר')).toEqual([{ text: 'דָּבָר', tag: { lang: 'he', dir: 'rtl' } }])
  })

  it('does not invent a run for text with no original script', () => {
    expect(scriptRuns('LORD, Yahweh, the covenant name')).toEqual([
      { text: 'LORD, Yahweh, the covenant name' },
    ])
    expect(scriptRuns('')).toEqual([])
  })

  it('never rewrites the corpus text', () => {
    const text = 'beginning, chief: רֵאשִׁית (first) — γενέσεως'
    expect(scriptRuns(text).map((run) => run.text).join('')).toBe(text)
  })

  it('tags a square-script run `arc` when the caller knows the entry is Aramaic', () => {
    expect(scriptRuns('מֶ֫לֶךְ', 'aramaic')).toEqual([
      { text: 'מֶ֫לֶךְ', tag: { lang: 'arc', dir: 'rtl' } },
    ])
    // A Greek citation inside an Aramaic entry is still Greek.
    const runs = scriptRuns('מֶ֫לֶךְ λόγος', 'aramaic')
    expect(runs.map((run) => run.tag?.lang)).toEqual(['arc', undefined, 'grc'])
    // The override is for Aramaic only: Hebrew and Greek entries are unchanged.
    expect(scriptRuns('דָּבָר', 'hebrew')[0].tag?.lang).toBe('he')
    expect(scriptRuns('λόγος', 'greek')[0].tag?.lang).toBe('grc')
  })
})

describe('hasOriginalScript', () => {
  it('detects Hebrew and Greek and nothing else', () => {
    expect(hasOriginalScript('רֵאשִׁית')).toBe(true)
    expect(hasOriginalScript('λόγος')).toBe(true)
    expect(hasOriginalScript('reshith')).toBe(false)
    expect(hasOriginalScript('')).toBe(false)
  })
})

function render(text: string, className?: string): string {
  return renderToStaticMarkup(
    createElement('p', null, createElement(OriginalLanguageText, { text, className })),
  )
}

describe('OriginalLanguageText', () => {
  it('tags a single run and keeps the caller’s class on the same element', () => {
    expect(render('λόγος', 'font-serif')).toBe('<p><span class="font-serif" lang="grc">λόγος</span></p>')
  })

  it('tags only the original-language runs of a mixed string', () => {
    expect(render('the word λόγος means')).toBe(
      '<p>the word <span lang="grc">λόγος</span> means</p>',
    )
  })

  it('keeps English punctuation outside the Hebrew run', () => {
    // No `dir` on an inline run: an RTL claim here would move the comma.
    expect(render('H7225 רֵאשִׁית, beginning')).toBe(
      '<p>H7225 <span lang="he">רֵאשִׁית</span>, beginning</p>',
    )
  })

  it('renders a gloss with no original script as bare text, with no element', () => {
    expect(render('LORD, Yahweh')).toBe('<p>LORD, Yahweh</p>')
    expect(render('LORD, Yahweh', 'text-muted-foreground')).toBe('<p>LORD, Yahweh</p>')
  })

  it('wraps a multi-run string once when a class is supplied', () => {
    expect(render('λόγος and דָּבָר', 'font-serif')).toBe(
      '<p><span class="font-serif"><span lang="grc">λόγος</span> and <span lang="he">דָּבָר</span></span></p>',
    )
  })
})
