import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The auth surfaces, in all five locales.
 *
 * A key that exists only in `en` is invisible in review: `t(key, 'English
 * fallback')` keeps rendering fluent English, and the fallback is the string
 * the reviewer reads. So the keys are listed explicitly here, with no
 * snapshot, and asserted one by one. The final block scans the components for
 * literal `t('…')` keys, because a key that is referenced but never added to
 * `locales/*` is the failure this file exists to catch.
 */

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale, namespace: string): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/${namespace}.json`), 'utf8'),
  ) as Catalogue
}

function loadAll(locale: Locale): Catalogue {
  const directory = join(process.cwd(), 'locales', locale)
  return Object.assign(
    {},
    ...readdirSync(directory)
      .filter((file) => file.endsWith('.json'))
      .map(
        (file) =>
          JSON.parse(readFileSync(join(directory, file), 'utf8')) as Record<string, string>,
      ),
  )
}

/** Every auth string the modal, the request page and the reset page render. */
const AUTH_KEYS = [
  'auth.forgotPassword',
  'auth.rateLimit',
  'auth.emailLimit',
  'auth.magic.failed',
  'auth.magic.sentBody',
  'auth.magic.useDifferent',
  'auth.request.title',
  'auth.request.intro',
  'auth.request.emailLabel',
  'auth.request.submit',
  'auth.request.submitting',
  'auth.request.sentTitle',
  'auth.request.sentBody',
  'auth.request.failed',
  'auth.request.back',
  'auth.reset.title',
  'auth.reset.intro',
  'auth.reset.newPassword',
  'auth.reset.confirmPassword',
  'auth.reset.submit',
  'auth.reset.submitting',
  'auth.reset.hint',
  'auth.reset.checking',
  'auth.reset.noSessionTitle',
  'auth.reset.noSessionBody',
  'auth.reset.noSessionAction',
  'auth.reset.successTitle',
  'auth.reset.successBody',
  'auth.reset.successAction',
  'auth.reset.error.short',
  'auth.reset.error.long',
  'auth.reset.error.mismatch',
  'auth.reset.error.same',
  'auth.reset.error.rate',
  'auth.reset.error.failed',
  'auth.modal.close',
  'auth.modal.signinTitle',
  'auth.modal.signupTitle',
  'auth.modal.hint',
  'auth.modal.usePassword',
  'auth.modal.useMagicLink',
  'auth.modal.magicSignin',
  'auth.modal.magicSignup',
  'auth.modal.passwordPlaceholder.signin',
  'auth.modal.passwordPlaceholder.signup',
  'auth.modal.createAccount',
  'auth.modal.signIn',
  'auth.modal.noAccount',
  'auth.modal.haveAccount',
  'auth.modal.signUp',
  'auth.modal.signInLink',
] as const

const RAW_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/
const PLACEHOLDER = /\{([a-zA-Z]+)\}/g

function placeholders(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]).sort()
}

describe.each(LOCALES)('auth copy: %s', (locale) => {
  it('carries every key the auth screens render', () => {
    const entries = load(locale, 'common')
    const missing = AUTH_KEYS.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}/common.json`).toEqual([])
  })

  it('has no empty or key-shaped value', () => {
    const entries = load(locale, 'common')
    for (const key of AUTH_KEYS) {
      const value = entries[key]
      expect(value, `${locale} ${key}`).toBeTruthy()
      expect(value.trim(), `${locale} ${key}`).not.toBe('')
      expect(value, `${locale} ${key} renders a raw key`).not.toMatch(RAW_KEY)
      expect(value, `${locale} ${key} is the bare key`).not.toBe(key)
    }
  })

  it('keeps every placeholder the English copy uses', () => {
    const entries = load(locale, 'common')
    const english = load('en', 'common')
    for (const key of AUTH_KEYS) {
      expect(placeholders(entries[key]), `${locale} ${key}`).toEqual(
        placeholders(english[key] ?? ''),
      )
    }
  })
})

describe.each(LOCALES.filter((locale) => locale !== 'en'))('auth copy: %s is translated', (locale) => {
  it('is not the English sentence', () => {
    const entries = load(locale, 'common')
    const english = load('en', 'common')
    const untranslated = AUTH_KEYS.filter((key) => entries[key] === english[key])
    expect(untranslated).toEqual([])
  })

  it('is not a copy of the other Chinese script', () => {
    if (locale !== 'zh' && locale !== 'zh-Hant') return
    const other: Locale = locale === 'zh' ? 'zh-Hant' : 'zh'
    const entries = load(locale, 'common')
    const sibling = load(other, 'common')
    const identical = AUTH_KEYS.filter((key) => entries[key] === sibling[key])
    // A handful of short strings may genuinely coincide ("Veritas"), but the
    // reset flow is prose and must be written twice, not pasted between
    // Simplified and Traditional.
    expect(identical.length, `${locale} matches ${other} on ${identical.join(', ')}`).toBeLessThanOrEqual(
      2,
    )
  })
})

describe('auth source: every literal key exists in every locale', () => {
  const sources = [
    'components/auth-modal.tsx',
    'components/auth/forgot-password-form.tsx',
    'components/auth/reset-password-form.tsx',
  ]

  const referenced = [
    ...new Set(
      sources.flatMap((file) => {
        const source = readFileSync(join(process.cwd(), file), 'utf8')
        return [...source.matchAll(/\bt\(\s*(['"])([^'"]+)\1/g)].map((match) => match[2]!)
      }),
    ),
  ].sort()

  it('finds the components’ keys', () => {
    expect(referenced.length).toBeGreaterThan(40)
    expect(referenced).toContain('auth.forgotPassword')
    expect(referenced).toContain('auth.reset.noSessionBody')
  })

  it.each(LOCALES)('%s carries every key the auth components reference', (locale) => {
    const entries = loadAll(locale)
    const missing = referenced.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}`).toEqual([])
  })

  it('passes a fallback to every t() call', () => {
    for (const file of sources) {
      const source = readFileSync(join(process.cwd(), file), 'utf8')
      const bare = [...source.matchAll(/\bt\(\s*(['"])([^'"]+)\1\s*\)/g)].map((match) => match[2]!)
      expect(bare, `${file} calls t() without a fallback`).toEqual([])
    }
  })
})
