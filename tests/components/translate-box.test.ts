/**
 * The plain translate box's chrome is localised in all five locales, and the
 * box is labelled and associated for assistive technology.
 *
 * The key list is derived from the component source, not hand-maintained: a new
 * `translate.box.*` string added to the component without a catalogue entry
 * fails here. The error keys built dynamically (`translate.box.error.${code}`)
 * are listed explicitly because a regex cannot see them.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

// The box renders inside `AuthProvider` in the app, and it opens the existing
// auth modal on submit. Rendering it bare (as these markup tests do) needs the
// same context surface the provider exposes.
vi.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
    signIn: async () => ({}),
    signInWithPassword: async () => ({}),
    signUp: async () => ({}),
    signOut: async () => {},
  }),
}))

import { TranslateBox } from '@/components/translate-box'
import { SUPPORTED_LOCALES } from '@/lib/i18n'

const root = process.cwd()

function catalogue(locale: string): Record<string, string> {
  return JSON.parse(readFileSync(join(root, 'locales', locale, 'translate.json'), 'utf8'))
}

const source = readFileSync(join(root, 'components', 'translate-box.tsx'), 'utf8')

const literalKeys = new Set(
  [...source.matchAll(/translate\.box\.[A-Za-z0-9_.-]+/g)]
    .map((match) => match[0])
    .filter((key) => !key.endsWith('.')),
)

const DYNAMIC_ERROR_KEYS = [
  'empty',
  'too-long',
  'no-letters',
  'unknown-source',
  'unknown-target',
  'ancient-target',
  'same-language',
  'missing-key',
  'provider-error',
  'timeout',
  'citation-only',
].map((code) => `translate.box.error.${code}`)

describe('translate box i18n', () => {
  it('uses at least the chrome a reader sees', () => {
    expect(literalKeys.size).toBeGreaterThan(25)
    expect(literalKeys.has('translate.box.heading')).toBe(true)
    expect(literalKeys.has('translate.box.resultLabel')).toBe(true)
    expect(literalKeys.has('translate.box.detected.hebrewAramaic')).toBe(true)
  })

  it('has every key the component uses in all five locales', () => {
    const english = catalogue('en')
    const required = [...literalKeys, ...DYNAMIC_ERROR_KEYS]

    for (const key of required) {
      expect(english[key], `en is missing ${key}`).toBeTypeOf('string')
      expect(english[key].length, `en has an empty ${key}`).toBeGreaterThan(0)
    }

    for (const locale of SUPPORTED_LOCALES) {
      const messages = catalogue(locale)
      for (const key of required) {
        expect(messages[key], `${locale} is missing ${key}`).toBeTypeOf('string')
        expect(messages[key].length, `${locale} has an empty ${key}`).toBeGreaterThan(0)
      }
      // The page header key is used by `app/translate/page.tsx`, not the box.
      expect(messages['translate.box.pageSubtitle'], `${locale} is missing the page subtitle`)
        .toBeTypeOf('string')
    }
  })

  it('keeps every locale at parity with the English translate.box.* set', () => {
    const englishKeys = Object.keys(catalogue('en')).filter((key) => key.startsWith('translate.box.'))
    for (const locale of SUPPORTED_LOCALES) {
      const messages = catalogue(locale)
      const localeKeys = new Set(
        Object.keys(messages).filter((key) => key.startsWith('translate.box.')),
      )
      for (const key of englishKeys) {
        expect(localeKeys.has(key), `${locale} is missing ${key}`).toBe(true)
      }
      expect(localeKeys.size, `${locale} has translate.box keys English does not`).toBe(
        englishKeys.length,
      )
    }
  })
})

describe('translate box markup', () => {
  const html = renderToStaticMarkup(createElement(TranslateBox))

  it('associates every labelled control with its field', () => {
    const labels = [...html.matchAll(/<label[^>]*for="([^"]+)"/g)].map((match) => match[1])
    expect(labels.length).toBeGreaterThanOrEqual(3)
    for (const id of labels) {
      expect(html).toContain(`id="${id}"`)
    }
  })

  it('carries lang and dir on the source text node', () => {
    expect(html).toMatch(/<textarea[^>]*lang="und"/)
    expect(html).toMatch(/<textarea[^>]*dir="ltr"/)
  })

  it('renders the ancient and modern endonyms in their own script', () => {
    for (const endonym of ['עברית', 'ארמית', 'Ἑλληνικά', 'Latīna', '中文（简体）', '中文（繁體）']) {
      expect(html).toContain(endonym)
    }
  })

  it('states the out-of-scope target rule and the input limit', () => {
    expect(html).toContain('out of scope')
    expect(html).toContain('1,200')
  })
})

describe('the box is visible signed out, and the gate is at submit', () => {
  const html = renderToStaticMarkup(createElement(TranslateBox))

  it('still renders the input and the Translate button for a signed-out visitor', () => {
    expect(html).toContain('<textarea')
    expect(html).toContain('Text to translate')
    expect(html).toMatch(/Translate<\/button>/)
  })

  it('shows no translation and no machine label before a request', () => {
    expect(html).not.toContain('Machine-generated translation · not a published edition')
  })

  it('prompts at submit through the existing auth modal instead of hiding itself', () => {
    // A hidden feature is not a gate and a hidden feature is not discoverable.
    // The API refuses without a session; this component keeps the box on screen
    // and opens the modal the rest of the app already uses.
    expect(source).toContain("from '@/contexts/auth-context'")
    expect(source).toContain("from '@/components/auth-modal'")
    expect(source).toMatch(/if \(!user\) \{[\s\S]{0,240}?setAuthOpen\(true\)/)
    // No early return that would drop the box for a signed-out reader.
    expect(source).not.toMatch(/if \(!user\)[^\n]*return null/)
  })
})
